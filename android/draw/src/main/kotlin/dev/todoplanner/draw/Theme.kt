package dev.todoplanner.draw

/** 색: 0xAARRGGBB. 앱의 진주빛 테마 (widget/planner-widget.js의 LIGHT · DARK와 같은 값) */
fun rgb(hex: Int, alpha: Float = 1f): Int = ((alpha.coerceIn(0f, 1f) * 255f + 0.5f).toInt() shl 24) or (hex and 0xFFFFFF)
fun withAlpha(color: Int, k: Float): Int = rgb(color, ((color ushr 24) / 255f) * k)
fun mix(a: Int, b: Int, t: Float): Int {
    fun ch(sh: Int) = (((a shr sh) and 255) + (((b shr sh) and 255) - ((a shr sh) and 255)) * t + 0.5f).toInt() shl sh
    return (0xFF shl 24) or ch(16) or ch(8) or ch(0)
}

/** 볼록한 면 하나의 색 묶음 */
class Surf(
    val c: IntArray, val mid: Float, val border: Int, val under: Int, val under2: Int?,
    val shadow: Int, val shadowA: Float, val hi: Int, val hiA: Float
)

class Theme(
    val dark: Boolean, val bg: IntArray, val bgStops: FloatArray,
    val card: Surf, val cell: Surf, val pill: Surf,
    val todayBg: Int, val todayRing: Int,
    val text: Int, val text2: Int, val text3: Int, val done: Int, val dd: Int,
    val line: Int, val lineHi: Int, val plLine: Int, val plCell: Int,
    val chkBg: Int, val chkBd: Int, val chkOn: Int,
    val plb: IntArray, val plf: IntArray,
    val sat: Int, val sun: Int, val spc: Int, val due: Int, val band: Int, val bandRed: Int,
    val chip: Int, val segHi: Int,
    val glass: Boolean = false, val chkMark: Int = rgb(0xFFFFFF), val shadow: Int = 0
)

private fun arr(vararg v: Int) = IntArray(v.size) { rgb(v[it]) }

val LIGHT = Theme(
    dark = false, bg = arr(0xCFCABC, 0xE0DCD2, 0xF4F2EC), bgStops = floatArrayOf(0f, 0.38f, 1f),
    card = Surf(arr(0xFDFCFA, 0xF1EEE6, 0xE4DFD3), 0.45f, rgb(0xFFFFFF), rgb(0xCFC3AB), rgb(0xFFFFFF, 0.8f), 0x5F5541, 0.18f, 0xFFFFFF, 0.9f),
    cell = Surf(arr(0xFBFAF7, 0xEFEBE3, 0xE3DED2), 0.55f, rgb(0xFFFFFF), rgb(0xD2C7B0), null, 0x5F5541, 0.13f, 0xFFFFFF, 0.9f),
    pill = Surf(arr(0xFEFDFB, 0xF0ECE4, 0xE2DCCF), 0.6f, rgb(0xFFFFFF), rgb(0xCFC3AB), null, 0x5F5541, 0.14f, 0xFFFFFF, 0.9f),
    todayBg = rgb(0xFFFFFF), todayRing = rgb(0xBFAE8C),
    text = rgb(0x37332B), text2 = rgb(0x8A8372), text3 = rgb(0xA39C8B), done = rgb(0xA39C8B), dd = rgb(0x75633F),
    line = rgb(0xA09278, 0.24f), lineHi = rgb(0xFFFFFF, 0.85f), plLine = rgb(0xA09278, 0.16f), plCell = rgb(0xA09278, 0.08f),
    chkBg = rgb(0xFAF9F6), chkBd = rgb(0xC6BAA0), chkOn = rgb(0xB5A480),
    plb = arr(0xE0D2B1, 0xCCD9C7, 0xE6CCBF, 0xC9D3E0, 0xDBCDE0, 0xE3D9B8),
    plf = arr(0x574519, 0x2A4D33, 0x653021, 0x2B4263, 0x4A3158, 0x564A1A),
    sat = rgb(0x436DAD), sun = rgb(0xB44A38), spc = rgb(0x44825A), due = rgb(0xB8742A), band = rgb(0xD4DCD0), bandRed = rgb(0xE9D6CE),
    chip = rgb(0x8C7C60, 0.10f), segHi = rgb(0xFFFFFF, 0.55f)
)

val DARK = Theme(
    dark = true, bg = arr(0x1E1C18, 0x191814, 0x141310), bgStops = floatArrayOf(0f, 0.5f, 1f),
    card = Surf(arr(0x35322C, 0x2B2924, 0x23211D), 0.45f, rgb(0x4A4437), rgb(0x0E0D0B), rgb(0xFFFFFF, 0.04f), 0x000000, 0.45f, 0xFFFFFF, 0.10f),
    cell = Surf(arr(0x33302A, 0x2B2924, 0x24221E), 0.55f, rgb(0x4A4437), rgb(0x0E0D0B), null, 0x000000, 0.35f, 0xFFFFFF, 0.10f),
    pill = Surf(arr(0x3A372F, 0x2E2B26, 0x25231F), 0.6f, rgb(0x4A4437), rgb(0x0E0D0B), null, 0x000000, 0.35f, 0xFFFFFF, 0.10f),
    todayBg = rgb(0x3B3831), todayRing = rgb(0x9C8B68),
    text = rgb(0xF2EEE6), text2 = rgb(0xA39C8B), text3 = rgb(0x7F786A), done = rgb(0x7F786A), dd = rgb(0xE2CB94),
    line = rgb(0x4A4437, 1f), lineHi = rgb(0xFFFFFF, 0.04f), plLine = rgb(0xA09278, 0.14f), plCell = rgb(0xA09278, 0.07f),
    chkBg = rgb(0x23211D), chkBd = rgb(0x6E6553), chkOn = rgb(0xB5A480),
    plb = arr(0x4A4130, 0x34443A, 0x4E3A33, 0x333E4D, 0x43384B, 0x4A4533),
    plf = arr(0xEADDBC, 0xCFE2CB, 0xEFD2C5, 0xCCD9EB, 0xE2D2E9, 0xE9DFBC),
    sat = rgb(0x7FA2DA), sun = rgb(0xE07A66), spc = rgb(0x74B98A), due = rgb(0xE0A45C), band = rgb(0x3B493A), bandRed = rgb(0x533B33),
    chip = rgb(0xFFFFFF, 0.07f), segHi = rgb(0xFFFFFF, 0.10f)
)

/**
 * "투명" 모양: 배경 없이 배경화면이 비쳐 보이고 글자와 가는 테두리 선만 보인다 (아이폰의 glass 종류).
 * 색은 한 가지(밝게 = 흰색, 어둡게 = 먹색)이고 굵기 · 투명도 · 기호로 구분한다.
 */
fun glassTheme(inkDark: Boolean): Theme {
    val ink = if (inkDark) 0x1C1C1E else 0xFFFFFF
    fun a(k: Float) = rgb(ink, k)
    val none = Surf(intArrayOf(0, 0, 0), 0.5f, 0, 0, null, 0, 0f, 0, 0f)
    val blocks = intArrayOf(a(0.50f), a(0.30f), a(0.42f), a(0.24f), a(0.46f), a(0.36f))    // 타임테이블 블록: 투명도 차이로 구분
    return Theme(
        dark = false, bg = intArrayOf(0, 0, 0), bgStops = floatArrayOf(0f, 0.5f, 1f),
        card = none, cell = none, pill = none,
        todayBg = a(if (inkDark) 0.12f else 0.18f), todayRing = a(0.5f),
        text = a(0.96f), text2 = a(0.68f), text3 = a(0.5f), done = a(0.42f), dd = a(0.96f),
        line = a(0.26f), lineHi = 0, plLine = a(0.24f), plCell = a(0.11f),
        chkBg = 0, chkBd = a(0.7f), chkOn = a(0.32f),
        plb = blocks, plf = IntArray(6) { a(1f) },
        sat = a(0.96f), sun = a(0.96f), spc = a(0.9f), due = a(0.75f), band = a(0.2f), bandRed = a(0.2f),
        chip = a(0.12f), segHi = 0,
        glass = true, chkMark = a(1f),
        shadow = if (inkDark) 0 else rgb(0x000000, 0.3f)      // 배경화면이 밝아도(어두워도) 읽히게 글자 뒤 옅은 그림자
    )
}
