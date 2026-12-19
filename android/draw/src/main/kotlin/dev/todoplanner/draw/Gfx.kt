package dev.todoplanner.draw

/**
 * 그리기 도구. 좌표는 dp(아이폰의 포인트와 같은 단위), 색은 0xAARRGGBB.
 * 안드로이드에서는 Canvas, PC 미리 보기에서는 Java2D가 이 인터페이스를 구현한다.
 */
interface Gfx {
    /** 모서리마다 반지름이 다른 둥근 사각형 채우기 (tl · tr · br · bl) */
    fun fillRR(x: Float, y: Float, w: Float, h: Float, tl: Float, tr: Float, br: Float, bl: Float, color: Int)
    /** 둥근 사각형 여러 개를 하나의 도형으로 합쳐 채운다 (겹치거나 맞닿은 곳에 이음선이 생기지 않는다). 사각형마다 x, y, w, h, tl, tr, br, bl */
    fun fillUnion(rects: FloatArray, color: Int)
    fun strokeRR(x: Float, y: Float, w: Float, h: Float, r: Float, color: Int, lw: Float)
    /** 위에서 아래로 흐르는 그라데이션으로 채운 둥근 사각형 (위젯 바탕) */
    fun fillGradientRR(x: Float, y: Float, w: Float, h: Float, r: Float, colors: IntArray, stops: FloatArray)
    fun line(x0: Float, y0: Float, x1: Float, y1: Float, color: Int, lw: Float)
    fun fillOval(x: Float, y: Float, w: Float, h: Float, color: Int)
    fun strokeOval(x: Float, y: Float, w: Float, h: Float, color: Int, lw: Float)
    /** 꺾은선 (x0,y0,x1,y1,…), 끝과 모서리는 둥글게 */
    fun polyline(pts: FloatArray, color: Int, lw: Float)
    /** 원호: 3시 방향이 0도, 시계 방향 */
    fun arc(cx: Float, cy: Float, r: Float, startDeg: Float, sweepDeg: Float, color: Int, lw: Float)
    /** weight: 0 보통 · 1 중간 · 2 약간 굵게 · 3 굵게 */
    /** 글자 뒤 옅은 그림자 색 (0이면 없음). "투명" 모양에서 쓴다 */
    fun textShadow(color: Int) {}
    fun textWidth(s: String, size: Float, weight: Int): Float
    fun text(s: String, x: Float, baseline: Float, size: Float, weight: Int, color: Int)
}
