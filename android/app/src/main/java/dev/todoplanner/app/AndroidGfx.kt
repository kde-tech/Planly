package dev.todoplanner.app

import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.os.Build
import dev.todoplanner.draw.Gfx

/** 위젯 그리기 도구의 안드로이드 구현 (Canvas). PC 미리 보기의 Java2D 구현과 같은 그림을 낸다. */
class AndroidGfx(private val c: Canvas) : Gfx {
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val tp = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG or Paint.LINEAR_TEXT_FLAG)
    private val path = Path()
    private val rect = RectF()
    private val faces = arrayOfNulls<Typeface>(4)

    private fun face(weight: Int): Typeface {
        val w = weight.coerceIn(0, 3)
        return faces[w] ?: (
            if (Build.VERSION.SDK_INT >= 28) Typeface.create(Typeface.DEFAULT, intArrayOf(400, 500, 600, 700)[w], false)
            else if (w >= 2) Typeface.DEFAULT_BOLD else Typeface.DEFAULT
        ).also { faces[w] = it }
    }
    private fun fill(color: Int) = p.apply { style = Paint.Style.FILL; shader = null; this.color = color }
    private fun stroke(color: Int, lw: Float, round: Boolean = true) = p.apply {
        style = Paint.Style.STROKE; shader = null; this.color = color; strokeWidth = lw
        strokeCap = if (round) Paint.Cap.ROUND else Paint.Cap.BUTT; strokeJoin = Paint.Join.ROUND
    }
    private fun addRR(x: Float, y: Float, w: Float, h: Float, tl: Float, tr: Float, br: Float, bl: Float) {
        rect.set(x, y, x + w, y + h)
        path.addRoundRect(rect, floatArrayOf(tl, tl, tr, tr, br, br, bl, bl), Path.Direction.CW)
    }

    override fun fillRR(x: Float, y: Float, w: Float, h: Float, tl: Float, tr: Float, br: Float, bl: Float, color: Int) {
        path.rewind(); addRR(x, y, w, h, tl, tr, br, bl); c.drawPath(path, fill(color))
    }
    override fun fillUnion(rects: FloatArray, color: Int) {
        path.rewind(); path.fillType = Path.FillType.WINDING      // 같은 방향으로 겹친 도형은 하나로 합쳐져 채워진다
        var i = 0
        while (i + 7 < rects.size) { addRR(rects[i], rects[i + 1], rects[i + 2], rects[i + 3], rects[i + 4], rects[i + 5], rects[i + 6], rects[i + 7]); i += 8 }
        c.drawPath(path, fill(color))
    }
    override fun strokeRR(x: Float, y: Float, w: Float, h: Float, r: Float, color: Int, lw: Float) {
        rect.set(x, y, x + w, y + h); c.drawRoundRect(rect, r, r, stroke(color, lw))
    }
    override fun fillGradientRR(x: Float, y: Float, w: Float, h: Float, r: Float, colors: IntArray, stops: FloatArray) {
        rect.set(x, y, x + w, y + h)
        fill(-1).shader = LinearGradient(0f, y, 0f, y + h, colors, stops, Shader.TileMode.CLAMP)
        c.drawRoundRect(rect, r, r, p)
        p.shader = null
    }
    override fun line(x0: Float, y0: Float, x1: Float, y1: Float, color: Int, lw: Float) = c.drawLine(x0, y0, x1, y1, stroke(color, lw, false))
    override fun fillOval(x: Float, y: Float, w: Float, h: Float, color: Int) { rect.set(x, y, x + w, y + h); c.drawOval(rect, fill(color)) }
    override fun strokeOval(x: Float, y: Float, w: Float, h: Float, color: Int, lw: Float) { rect.set(x, y, x + w, y + h); c.drawOval(rect, stroke(color, lw)) }
    override fun polyline(pts: FloatArray, color: Int, lw: Float) {
        path.rewind(); path.moveTo(pts[0], pts[1])
        var i = 2
        while (i + 1 < pts.size) { path.lineTo(pts[i], pts[i + 1]); i += 2 }
        c.drawPath(path, stroke(color, lw))
    }
    override fun arc(cx: Float, cy: Float, r: Float, startDeg: Float, sweepDeg: Float, color: Int, lw: Float) {
        rect.set(cx - r, cy - r, cx + r, cy + r); c.drawArc(rect, startDeg, sweepDeg, false, stroke(color, lw))
    }
    override fun textShadow(color: Int) {
        if (color == 0) tp.clearShadowLayer() else tp.setShadowLayer(1.2f, 0f, 0.4f, color)
    }
    override fun textWidth(s: String, size: Float, weight: Int): Float {
        tp.typeface = face(weight); tp.textSize = size
        return tp.measureText(s)
    }
    override fun text(s: String, x: Float, baseline: Float, size: Float, weight: Int, color: Int) {
        tp.typeface = face(weight); tp.textSize = size; tp.color = color
        c.drawText(s, x, baseline, tp)
    }
}
