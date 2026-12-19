package dev.todoplanner.draw

import java.awt.BasicStroke
import java.awt.Color
import java.awt.Font
import java.awt.Graphics2D
import java.awt.LinearGradientPaint
import java.awt.RenderingHints
import java.awt.geom.Arc2D
import java.awt.geom.Ellipse2D
import java.awt.geom.Line2D
import java.awt.geom.Path2D
import java.awt.geom.RoundRectangle2D
import java.awt.image.BufferedImage
import java.io.File
import javax.imageio.ImageIO

/** PC 미리 보기: 앱과 같은 그리기 코드(Painter)를 Java2D로 그려 PNG로 저장한다 */
class AwtGfx(private val g: Graphics2D) : Gfx {
    private val family = listOf("Malgun Gothic", "맑은 고딕", "Noto Sans CJK KR", "SansSerif")
        .first { f -> f == "SansSerif" || java.awt.GraphicsEnvironment.getLocalGraphicsEnvironment().availableFontFamilyNames.contains(f) }
    private fun c(color: Int) = Color(color, true)
    private fun font(size: Float, weight: Int) = Font(family, if (weight >= 2) Font.BOLD else Font.PLAIN, 1).deriveFont(size)
    private fun stroke(lw: Float) = BasicStroke(lw, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND)

    private fun path(x: Float, y: Float, w: Float, h: Float, tl: Float, tr: Float, br: Float, bl: Float): Path2D.Float {
        val p = Path2D.Float()
        p.moveTo(x + tl, y); p.lineTo(x + w - tr, y)
        if (tr > 0) p.quadTo(x + w, y, x + w, y + tr)
        p.lineTo(x + w, y + h - br)
        if (br > 0) p.quadTo(x + w, y + h, x + w - br, y + h)
        p.lineTo(x + bl, y + h)
        if (bl > 0) p.quadTo(x, y + h, x, y + h - bl)
        p.lineTo(x, y + tl)
        if (tl > 0) p.quadTo(x, y, x + tl, y)
        p.closePath()
        return p
    }

    override fun fillRR(x: Float, y: Float, w: Float, h: Float, tl: Float, tr: Float, br: Float, bl: Float, color: Int) {
        g.color = c(color)
        if (tl == tr && tr == br && br == bl) g.fill(RoundRectangle2D.Float(x, y, w, h, tl * 2, tl * 2)) else g.fill(path(x, y, w, h, tl, tr, br, bl))
    }
    override fun fillUnion(rects: FloatArray, color: Int) {
        val p = Path2D.Float(Path2D.WIND_NON_ZERO)
        var i = 0
        while (i < rects.size) { p.append(path(rects[i], rects[i + 1], rects[i + 2], rects[i + 3], rects[i + 4], rects[i + 5], rects[i + 6], rects[i + 7]), false); i += 8 }
        g.color = c(color); g.fill(p)
    }
    override fun strokeRR(x: Float, y: Float, w: Float, h: Float, r: Float, color: Int, lw: Float) {
        g.color = c(color); g.stroke = stroke(lw); g.draw(RoundRectangle2D.Float(x, y, w, h, r * 2, r * 2))
    }
    override fun fillGradientRR(x: Float, y: Float, w: Float, h: Float, r: Float, colors: IntArray, stops: FloatArray) {
        g.paint = LinearGradientPaint(0f, y, 0f, y + h, stops, colors.map { c(it) }.toTypedArray())
        g.fill(RoundRectangle2D.Float(x, y, w, h, r * 2, r * 2))
    }
    override fun line(x0: Float, y0: Float, x1: Float, y1: Float, color: Int, lw: Float) {
        g.color = c(color); g.stroke = BasicStroke(lw, BasicStroke.CAP_BUTT, BasicStroke.JOIN_MITER); g.draw(Line2D.Float(x0, y0, x1, y1))
    }
    override fun fillOval(x: Float, y: Float, w: Float, h: Float, color: Int) { g.color = c(color); g.fill(Ellipse2D.Float(x, y, w, h)) }
    override fun strokeOval(x: Float, y: Float, w: Float, h: Float, color: Int, lw: Float) {
        g.color = c(color); g.stroke = stroke(lw); g.draw(Ellipse2D.Float(x, y, w, h))
    }
    override fun polyline(pts: FloatArray, color: Int, lw: Float) {
        val p = Path2D.Float(); p.moveTo(pts[0], pts[1])
        var i = 2
        while (i < pts.size) { p.lineTo(pts[i], pts[i + 1]); i += 2 }
        g.color = c(color); g.stroke = stroke(lw); g.draw(p)
    }
    override fun arc(cx: Float, cy: Float, r: Float, startDeg: Float, sweepDeg: Float, color: Int, lw: Float) {
        g.color = c(color); g.stroke = stroke(lw)
        g.draw(Arc2D.Float(cx - r, cy - r, r * 2, r * 2, -startDeg, -sweepDeg, Arc2D.OPEN))     // Java2D는 반시계 방향이 +
    }
    private var shadow = 0
    override fun textShadow(color: Int) { shadow = color }
    override fun textWidth(s: String, size: Float, weight: Int): Float =
        font(size, weight).getStringBounds(s, g.fontRenderContext).width.toFloat()
    override fun text(s: String, x: Float, baseline: Float, size: Float, weight: Int, color: Int) {
        g.font = font(size, weight)
        if (shadow != 0) {      // 폰에서는 흐린 그림자(setShadowLayer). PC에서는 조금씩 어긋나게 여러 번 그려 흉내 낸다
            g.color = c(withAlpha(shadow, 0.28f))
            for ((dx, dy) in listOf(0f to 0.7f, 0.6f to 0.5f, -0.6f to 0.5f, 0f to 1.2f, 0f to -0.3f)) g.drawString(s, x + dx, baseline + dy)
        }
        g.color = c(color); g.drawString(s, x, baseline)
    }
}

/** wall이 있으면 가짜 배경화면 위에 위젯을 12dp 안쪽에 올려서 그린다 (홈 화면에서 보이는 모습) */
fun render(W: Int, H: Int, sc: Scene, scale: Int = 3, wall: IntArray? = null): BufferedImage {
    val m = if (wall != null) 12 else 0
    val img = BufferedImage((W + m * 2) * scale, (H + m * 2) * scale, BufferedImage.TYPE_INT_ARGB)
    val g = img.createGraphics()
    g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON)
    g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON)
    g.setRenderingHint(RenderingHints.KEY_FRACTIONALMETRICS, RenderingHints.VALUE_FRACTIONALMETRICS_ON)
    g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE)
    g.scale(scale.toDouble(), scale.toDouble())
    if (wall != null) {
        val fw = (W + m * 2).toFloat(); val fh = (H + m * 2).toFloat()
        g.paint = LinearGradientPaint(0f, 0f, fw * 0.6f, fh, floatArrayOf(0f, 0.55f, 1f), wall.map { Color(it) }.toTypedArray())
        g.fillRect(0, 0, W + m * 2, H + m * 2)
        g.paint = java.awt.RadialGradientPaint(fw * 0.75f, fh * 0.25f, fw * 0.7f, floatArrayOf(0f, 1f), arrayOf(Color(255, 255, 255, 38), Color(255, 255, 255, 0)))
        g.fillRect(0, 0, W + m * 2, H + m * 2)
        g.translate(m, m)
    }
    drawWidget(AwtGfx(g), W.toFloat(), H.toFloat(), sc)
    g.dispose()
    return img
}

/** 예시 데이터: 2026년 12월 19일(토) */
fun sample(): Data {
    val today = "2026-12-19"
    val tasks = listOf(
        Task("아침 운동", 7 * 60, 8 * 60, true, 0),
        Task("장보기", null, null, true, 1),
        Task("기획안 초안 쓰기", 9 * 60 + 30, 11 * 60 + 30, false, 2),
        Task("점심 약속 (강남)", 12 * 60, 13 * 60 + 30, false, 3),
        Task("세탁소 들르기", null, null, false, 4),
        Task("안드로이드 위젯 확인", 14 * 60, 16 * 60, false, 5),
        Task("책 읽기", 20 * 60, 21 * 60, false, 0),
        Task("가계부 정리", null, null, false, 1),
        Task("영화 보기", 21 * 60 + 30, 23 * 60 + 40, false, 2),
        Task("내일 일정 확인", null, null, false, 3)
    )
    val g = monthGrid(today)
    val special = mapOf(
        "2026-12-03" to listOf(Name("엄마 생신", "spc")),
        "2026-12-11" to listOf(Name("보고서", "due")),
        "2026-12-19" to listOf(Name("결혼기념일", "spc")),
        "2026-12-24" to listOf(Name("크리스마스이브", "spc"), Name("연말정산 서류", "due")),
        "2026-12-25" to listOf(Name("성탄절", "red", h = true)),
        "2026-12-31" to listOf(Name("송년회", "spc"))
    )
    val leftBy = mapOf("2026-12-20" to 2, "2026-12-21" to 4, "2026-12-22" to 1, "2026-12-24" to 3, "2026-12-28" to 2, "2026-12-08" to 1)
    val days = (0 until g.weeks * 7).map { i ->
        val iso = addDays(g.from, i)
        var names = special[iso] ?: emptyList()
        if (iso >= "2026-12-14" && iso <= "2026-12-17") names = names + Name("제주 여행", "spc", r = true)
        val color = if (names.any { it.c == "red" }) "red" else if (names.any { it.c == "spc" }) "spc" else ""
        if (iso == today) Day(iso, color, names, tasks.count { !it.x }, tasks.size, tasks)
        else if (iso == "2026-12-20") Day(iso, color, names, 2, 2, listOf(Task("대청소", 10 * 60, 12 * 60, false, 0), Task("부모님께 전화", null, null, false, 1)))
        else if (iso == "2026-12-21") Day(iso, color, names, 4, 6, listOf(
            Task("주간 회의", 10 * 60, 11 * 60, false, 0), Task("치과 예약", 15 * 60, 16 * 60, false, 1), Task("보고서 마무리하고 보내기", null, null, false, 2),
            Task("택배 보내기", null, null, false, 3), Task("메일 답장", 9 * 60, 9 * 60 + 30, true, 4), Task("우유 사기", null, null, true, 5)))
        else if (iso == "2026-12-22") Day(iso, color, names, 1, 1, listOf(Task("도서관 책 반납", null, null, false, 0)))
        else if (iso == "2026-12-24") Day(iso, color, names, 3, 3, listOf(
            Task("선물 포장", null, null, false, 0), Task("케이크 찾기", 17 * 60, 17 * 60 + 30, false, 1), Task("저녁 식사 예약 확인", 12 * 60, 12 * 60 + 30, false, 2)))
        else Day(iso, color, names, leftBy[iso] ?: 0, leftBy[iso] ?: 0)
    }
    return Data(days, listOf(Range("제주 여행", "2026-12-14", "2026-12-17")),
        listOf(Dday("크리스마스", "2026-12-25"), Dday("새해", "2027-01-01"), Dday("자격증 시험", "2027-02-20")))
}

fun main(args: Array<String>) {
    val out = File(args.firstOrNull() ?: "preview").apply { mkdirs() }
    out.listFiles()?.filter { it.name.endsWith(".png") }?.forEach { it.delete() }        // 예전 미리 보기는 지운다
    val data = sample()
    fun scene(kind: String, style: String = "glass", dark: Boolean = false, inkDark: Boolean = false, d: Data? = data, stamp: String = "16:21 갱신") =
        Scene(kind, d, "2026-12-19", 15 * 60 + 2, dark, stamp,
            "앱을 열어 로그인해 주세요", "to do planner 앱에서 로그인하면 위젯이 자동으로 연결돼요.", 24f, style, inkDark)
    // 가짜 배경화면: 회갈색(목표 사진의 느낌) · 밝은 색(어두운 글자 확인용)
    val taupe = intArrayOf(0x8E8278, 0x73695F, 0x9C8F83); val bright = intArrayOf(0xD9D2C8, 0xEFE9E0, 0xE3D6CB)
    fun save(name: String, w: Int, h: Int, sc: Scene, wall: IntArray) = ImageIO.write(render(w, h, sc, 3, wall), "png", File(out, "$name.png"))
    // 이름, 폭, 높이 (dp): 삼성 홈 화면의 여러 칸 크기
    val sizes = listOf(
        Triple("4x6", 345, 555), Triple("4x4", 340, 340), Triple("4x3", 340, 250), Triple("4x2", 340, 160),
        Triple("2x2", 160, 160), Triple("3x2", 250, 160), Triple("2x4", 160, 340), Triple("3x3", 250, 250), Triple("5x4", 400, 330)
    )
    val kinds = listOf("main" to "통합", "day" to "하루", "week" to "주간", "month" to "달력", "dday" to "디데이")
    for ((kind, ko) in kinds) {
        for ((name, w, h) in sizes) save("${ko}_투명_${name}_${w}x$h", w, h, scene(kind), taupe)
        for ((name, w, h) in sizes.take(5)) save("${ko}_진주빛_${name}_${w}x$h", w, h, scene(kind, "pearl"), taupe)
        save("${ko}_투명_어두운글자_4x4", 340, 340, scene(kind, inkDark = true), bright)
        save("${ko}_진주빛_다크_4x4", 340, 340, scene(kind, "pearl", dark = true), taupe)
        // 위젯 목록에 보이는 미리 보기 그림 (앱 리소스 drawable-nodpi/widget_<종류>_preview.png로 복사해 쓴다)
        val (pw, ph) = when (kind) { "week" -> 340 to 160; "dday" -> 250 to 250; else -> 300 to 300 }
        ImageIO.write(render(pw, ph, scene(kind, stamp = ""), 2, taupe), "png", File(out, "picker_$kind.png"))
    }
    save("통합_투명_오프라인_4x4", 340, 340, scene("main", stamp = "오프라인"), taupe)
    save("통합_투명_로그인안내_4x4", 340, 340, scene("main", d = null, stamp = ""), taupe)
    save("디데이_투명_없음_2x2", 160, 160, scene("dday", d = Data(emptyList())), taupe)
    println("미리 보기 ${out.listFiles()?.size ?: 0}개: ${out.absolutePath}")
}
