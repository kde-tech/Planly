package dev.todoplanner.draw

import java.time.LocalDate
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/* ---------- 크기 기준 ----------
   목표 모습: 아이폰 main glass 위젯(세로로 긴 크기, 약 345×555dp)에서 잰 글자 크기.
   다른 크기에서는 u(= 폭 ÷ 345, 낮은 크기는 높이도 함께)로 같은 비율을 유지한다.
   예전의 글자 배율 1.18은 이 값들에 이미 들어 있으므로 따로 곱하지 않는다. */
const val REF_W = 345f
const val S_TITLE = 15.5f          // "2026년 12월" · "12월 19일 토요일" (굵게)
const val S_WD = 9f                // 요일 줄 (흐리게)
const val S_NUM = 12f              // 달력 날짜 숫자
const val S_NAME = 8f              // 날짜 아래 이름
const val S_HEAD = 9f              // "TASKS" · "TIME TABLE" (굵게, 글자 간격 넓게)
const val S_TASK = 11f             // 할 일 내용
const val S_HOUR = 9f              // 타임테이블 시간 숫자 (굵게)
const val S_CHIP = 10f             // D-day 칩
const val S_STAMP = 7f             // "16:21 갱신"
const val ROW_H = 27f              // TASKS 한 줄 높이 기준 (세로로 긴 크기에서 8줄쯤)
const val LW = 0.7f                // 줄 굵기 (1dp 이하)
const val TIME_K = 0.75f           // TASKS 시작 시각 글자 = 내용 글자 × TIME_K

const val W_R = 0
const val W_M = 1
const val W_S = 2
const val W_B = 3

val WD = arrayOf("일", "월", "화", "수", "목", "금", "토")
fun dateOf(iso: String): LocalDate = LocalDate.parse(iso)
fun addDays(iso: String, n: Int): String = dateOf(iso).plusDays(n.toLong()).toString()
fun dayDiff(a: String, b: String): Int = (dateOf(b).toEpochDay() - dateOf(a).toEpochDay()).toInt()
fun wdOf(d: LocalDate): Int = d.dayOfWeek.value % 7          // 일요일 = 0
fun ddLabel(n: Int) = if (n > 0) "D-$n" else if (n == 0) "D-DAY" else "D+${-n}"
fun clock(m0: Int): String { val m = ((m0 % 1440) + 1440) % 1440; return "${m / 60}:${(m % 60).toString().padStart(2, '0')}" }
private fun rnd(v: Float) = v.roundToInt().toFloat()
private fun clampF(v: Float, lo: Float, hi: Float) = max(lo, min(v, hi))

class MonthGrid(val from: String, val to: String, val weeks: Int, val year: Int, val month: Int)

/** 이번 달 달력: 1일이 든 주의 일요일부터 필요한 주 수만큼 */
fun monthGrid(today: String): MonthGrid {
    val d = dateOf(today); val first = d.withDayOfMonth(1); val lead = wdOf(first)
    val weeks = ceil((lead + d.lengthOfMonth()) / 7.0).toInt()
    val from = first.minusDays(lead.toLong())
    return MonthGrid(from.toString(), from.plusDays(weeks * 7L - 1).toString(), weeks, d.year, d.monthValue)
}

class DdayItem(val n: String, val date: String, val d: Int)

/** 위젯 크기(dp) → 배치 이름: small · medium · large · tall */
fun modeOf(W: Float, H: Float): String = when {
    H < 220f -> if (W >= 280f) "medium" else "small"
    W < 220f -> "small"
    H >= 420f && H > W * 1.15f -> "tall"
    else -> "large"
}

/** 위젯 하나를 통째로 그린다 */
fun drawWidget(g: Gfx, W: Float, H: Float, sc: Scene) {
    val T = if (sc.style == "glass") glassTheme(sc.inkDark) else if (sc.dark) DARK else LIGHT
    val p = Painter(g, T, sc)
    if (T.glass) {
        // 위젯 전체를 감싸는 유리판: 아주 옅은 흰색 반투명 + 가는 테두리 (배경화면이 그대로 비친다)
        g.fillRR(0f, 0f, W, H, sc.corner, sc.corner, sc.corner, sc.corner, rgb(0xFFFFFF, if (sc.inkDark) 0.24f else 0.10f))
        g.strokeRR(0.4f, 0.4f, W - 0.8f, H - 0.8f, sc.corner, withAlpha(T.text, 0.38f), LW)
    } else g.fillGradientRR(0f, 0f, W, H, sc.corner, T.bg, T.bgStops)
    g.textShadow(T.shadow)
    val data = sc.data
    if (data == null) p.drawMessage(W, H, sc.title, sc.msg)
    else when (sc.kind) {
        "day" -> p.drawDay(W, H, data)
        "week" -> p.drawWeek(W, H, data)
        "month" -> p.drawMonthWidget(W, H, data)
        "dday" -> p.drawDday(W, H, data)
        else -> when (modeOf(W, H)) {
            "small" -> p.drawMainSmall(W, H, data)
            "medium" -> p.drawMainMedium(W, H, data)
            "tall" -> p.drawMainFull(W, H, data, true)
            else -> p.drawMainFull(W, H, data, false)
        }
    }
    p.drawStamp(W, H)
}

class Painter(private val g: Gfx, private val T: Theme, private val sc: Scene) {
    private val today = sc.today
    private val edge = withAlpha(T.text, 0.45f)      // 투명 모양의 카드 테두리

    /* ---------- 그리기 도구 ---------- */
    private fun rr(x: Float, y: Float, w: Float, h: Float, r0: Float, color: Int) {
        if (w <= 0f || h <= 0f) return
        val r = max(0f, min(r0, min(w / 2, h / 2)))
        g.fillRR(x, y, w, h, r, r, r, r, color)
    }
    private fun rr4(x: Float, y: Float, w: Float, h: Float, tl: Float, tr: Float, br: Float, bl: Float, color: Int) {
        if (w <= 0f || h <= 0f) return
        g.fillRR(x, y, w, h, tl, tr, br, bl, color)
    }
    private fun strokeRR(x: Float, y: Float, w: Float, h: Float, r: Float, color: Int, lw: Float) =
        g.strokeRR(x, y, w, h, max(0f, min(r, min(w / 2, h / 2))), color, lw)
    private fun hline(x0: Float, x1: Float, y: Float, color: Int, lw: Float = LW) = g.line(x0, y, x1, y, color, lw)
    private fun tw(s: String, size: Float, w: Int = W_R) = g.textWidth(s, size, w)

    /** 폭에 맞게 자르고 … 을 붙인다 */
    private fun fit(s: String, size: Float, maxW: Float, w: Int): String {
        if (tw(s, size, w) <= maxW) return s
        val cps = s.codePoints().toArray()
        var n = cps.size
        while (n > 0 && tw(String(cps, 0, n) + "…", size, w) > maxW) n--
        return if (n > 0) String(cps, 0, n).trimEnd() + "…" else ""
    }

    /** 글자: y는 줄의 위쪽. align l | c | r. 그린 폭을 돌려준다 */
    private fun text(
        s: String, x: Float, y: Float, w: Float, size: Float, color: Int,
        wt: Int = W_R, align: Char = 'l', nofit: Boolean = false
    ): Float {
        val str = if (nofit) s else fit(s, size, w, wt)
        if (str.isEmpty()) return 0f
        val full = tw(str, size, wt)
        val dx = when (align) { 'c' -> x + (w - full) / 2f; 'r' -> x + w - full; else -> x }
        g.text(str, dx, y + size * 0.95f, size, wt, color)
        return min(w, full)
    }
    private fun textMid(
        s: String, x: Float, cy: Float, w: Float, size: Float, color: Int,
        wt: Int = W_R, align: Char = 'l', nofit: Boolean = false
    ) = text(s, x, cy - size * 0.62f, w, size, color, wt, align, nofit)

    /** 글자 간격을 넓힌 제목 글자 (TASKS · TIME TABLE) */
    private fun spaced(s: String, x: Float, cy: Float, w: Float, size: Float, color: Int, sp: Float, right: Boolean) {
        val ws = s.map { tw(it.toString(), size, W_B) }
        val total = ws.sum() + sp * (s.length - 1)
        val k = if (total > w) w / total else 1f           // 좁으면 글자를 줄여 맞춘다
        var cx = if (right) x + w - total * k else x
        s.forEachIndexed { i, ch -> g.text(ch.toString(), cx, cy + size * k * 0.33f, size * k, W_B, color); cx += (ws[i] + sp) * k }
    }

    /** 진주빛 모양의 볼록한 카드: 그림자 · 흰 띠 · 샴페인빛 아랫선 · 흰 테두리 · 왼쪽 위가 밝은 그라데이션 · 안쪽 빛 */
    private fun convex(kind: String, x: Float, y: Float, w: Float, h: Float, r0: Float, u: Float) {
        val S = when (kind) { "card" -> T.card; "cell" -> T.cell; else -> T.pill }
        val r = min(r0, min(w / 2, h / 2))
        val n = 2
        for (k in n downTo 1) {     // 아래로 번지는 그림자
            val gg = k * (if (kind == "card") 2.6f else 1.6f) * u
            rr(x - gg * 0.4f, y + gg * 1.1f, w + gg * 0.8f, h + gg * 0.4f, r + gg * 0.4f, rgb(S.shadow, S.shadowA * 5f / 6f / n))
        }
        S.under2?.let { rr(x + 1.5f, y + 2.2f, w, h, r, it) }
        rr(x + 0.8f, y + 1.2f, w, h, r, S.under)
        rr(x, y, w, h, r, S.border)
        val ix = x + 1f; val iy = y + 1f; val iw = w - 2f; val ih = h - 2f; val ir = max(0f, r - 1f)
        rr(ix, iy, iw, ih, ir, S.c[2])
        val steps = if (kind == "card") 16 else 8
        val fx = ix + iw * 0.18f
        for (s in 1..steps) {
            val t = 1f - s / (steps + 1f)                  // 1(바깥) → 0(왼쪽 위 초점)
            val L = max(ix, fx - 1.2f * t * iw); val R = min(ix + iw, fx + 1.2f * t * iw); val B = min(iy + ih, iy + 0.9f * t * ih)
            val lw = R - L; val lh = B - iy
            if (lw < 1f || lh < 1f) break
            val color = if (t > S.mid) mix(S.c[1], S.c[2], (t - S.mid) / (1f - S.mid)) else mix(S.c[0], S.c[1], t / S.mid)
            var tl = if (L - ix < ir) ir else 0f
            var tr = if (ix + iw - R < ir) ir else 0f
            val big = min(lw / 2, lh)
            var bl = if (B >= iy + ih - 0.5f) ir else big
            var br = bl
            tl = min(tl, min(lh / 2, lw / 2)); tr = min(tr, min(lh / 2, lw / 2))
            bl = min(bl, min(lh - tl, lw / 2)); br = min(br, min(lh - tr, lw / 2))
            rr4(L, iy, lw, lh, tl, tr, max(0f, br), max(0f, bl), color)
        }
        strokeRR(ix + 0.9f, iy + 0.9f, iw - 1.8f, ih - 1.8f, max(0f, ir - 0.9f), rgb(S.hi, S.hiA * 0.55f), 1.2f)
    }

    /** 카드 하나. 투명: 가는 테두리 선만 · 진주빛: 볼록한 카드 */
    private fun card(x: Float, y: Float, w: Float, h: Float, u: Float, r: Float = rnd(14 * u)) {
        if (T.glass) strokeRR(x + 0.4f, y + 0.4f, w - 0.8f, h - 0.8f, r, edge, LW) else convex("card", x, y, w, h, r, u)
    }
    /** 옅게 채운 둥근 네모 + 가는 테두리 (오늘 칸 · D-DAY 칩) */
    private fun todayBox(x: Float, y: Float, w: Float, h: Float, r: Float) {
        rr(x, y, w, h, r, T.todayBg)
        strokeRR(x + 0.4f, y + 0.4f, w - 0.8f, h - 0.8f, r, T.todayRing, if (T.glass) LW else 1.1f)
    }

    /** 체크: 안 끝난 일은 가는 동그라미, 끝낸 일은 흐린 ✓ */
    private fun check(cx: Float, cy: Float, d: Float, on: Boolean) {
        if (!on) { g.strokeOval(cx - d / 2, cy - d / 2, d, d, T.chkBd, max(LW, d / 13f)); return }
        val k = d / 22f
        g.polyline(floatArrayOf(cx - 6 * k, cy + 0.5f * k, cx - 2 * k, cy + 5f * k, cx + 7f * k, cy - 5.5f * k), T.done, max(0.9f, 2.1f * k))
    }

    /** D-day 칩: 가는 테두리의 알약 모양 */
    private fun ddChip(x: Float, y: Float, w: Float, h: Float, label: String, n: Int, size: Float, u: Float) {
        if (n == 0) todayBox(x, y, w, h, h / 2)
        else if (T.glass) strokeRR(x + 0.4f, y + 0.4f, w - 0.8f, h - 0.8f, h / 2, edge, LW)
        else convex("pill", x, y, w, h, h / 2, u * 0.6f)
        textMid(label, x + h * 0.4f, y + h / 2, w - h * 0.8f, size, T.dd, W_M, 'c')
    }
    private fun chipW(label: String, size: Float, h: Float) = tw(label, size, W_M) + h * 0.9f

    private fun sortedDdays(data: Data): List<DdayItem> =
        data.ddays.map { DdayItem(it.n, it.date, dayDiff(today, it.date)) }
            .sortedWith(compareBy<DdayItem> { abs(it.d) }.thenByDescending { it.d })

    private fun dayOf(data: Data, iso: String): Day = data.days.firstOrNull { it.date == iso } ?: Day(iso)

    /* ---------- TASKS 카드: 줄을 많이, 고르게. 할 일이 없는 줄도 빈 줄로 그려 카드 높이를 꽉 채운다 ---------- */
    private fun tasksCard(u: Float, X: Float, Y: Float, Wc: Float, Hc: Float, tasks: List<Task>, maxRows: Int = 99) {
        card(X, Y, Wc, Hc, u)
        val ip = 9 * u; val hh = 19 * u; val x0 = X + ip; val x1 = X + Wc - ip
        spaced("TASKS", x0, Y + 3 * u + hh / 2, x1 - x0, S_HEAD * u, T.text2, 0.9f * u, false)
        val bTop = Y + 3 * u + hh; val bH = Y + Hc - 5 * u - bTop
        val N = max(2, min(maxRows, (bH / (ROW_H * u)).roundToInt()))
        val lh = bH / N
        val show = if (tasks.size > N) tasks.subList(0, N - 1) else tasks
        val fs = min(S_TASK * u, lh * 0.5f); val ts = fs * TIME_K; val cd = min(10.5f * u, lh * 0.46f)
        for (i in 0 until N) {
            val ly = bTop + i * lh; val cy = ly + lh / 2 + 0.3f
            hline(x0, x1, ly, T.line)                           // 줄 위쪽 가로선 (첫 줄은 제목 아래 선)
            val t = show.getOrNull(i)
            if (t == null) {
                if (i == N - 1 && tasks.size > N) textMid("+${tasks.size - (N - 1)}개", x0 + 1 * u, cy, x1 - x0, fs * 0.95f, T.text2)
                continue
            }
            check(x1 - cd / 2 - 0.5f, cy, cd, t.x)
            var right = x1 - cd - 5 * u
            if (t.s != null) {      // 시간은 시작 시각만 작게
                val lab = clock(t.s); val w = tw(lab, ts)
                textMid(lab, right - w, cy, w + 1, ts, if (t.x) T.done else T.text2, nofit = true)
                right -= w + 5 * u
            }
            textMid(t.t.ifEmpty { "제목 없음" }, x0 + 1 * u, cy, right - x0 - 1 * u, fs, if (t.x) T.done else T.text)
        }
    }

    /* ---------- TIME TABLE 카드: 한 시간 = 한 줄, 10분 단위. 격자선 없이 시간 숫자와 블록만 ---------- */
    private fun timeCard(u: Float, X: Float, Y: Float, Wc: Float, Hc: Float, tasks: List<Task>) {
        card(X, Y, Wc, Hc, u)
        val ip = 9 * u; val hh = 19 * u
        spaced("TIME TABLE", X + ip, Y + 3 * u + hh / 2, Wc - ip * 2, S_HEAD * u, T.text2, 0.9f * u, true)
        val bTop = Y + 3 * u + hh + 1 * u; val bH = Y + Hc - 6 * u - bTop
        // 오전 6시부터 자정까지 18줄. 자정 이후 일정이 있는 날만 그 시간까지 (최대 오전 6시)
        val FROM = 6 * 60
        fun plStart(s: Int) = if (s < FROM) s + 1440 else s
        var TO = 24 * 60
        for (t in tasks) if (t.s != null) TO = max(TO, min(30 * 60, ceil((plStart(t.s) + ((t.e ?: t.s) - t.s)) / 60.0).toInt() * 60))
        val rows = (TO - FROM) / 60; val rh = bH / rows
        val tx0 = X + ip - 2 * u; val tx1 = X + Wc - ip + 1 * u
        val thin = rh < 7.5f * u; val every = if (thin) 3 else 1          // 줄이 얇으면 시간 숫자는 3시간마다
        val hrs = if (thin) min(8f * u, rh * 1.9f) else min(S_HOUR * u, rh * 0.8f)
        val hrW = hrs * 1.45f; val gx = tx0 + hrW + 2 * u; val gw = tx1 - gx
        for (r in 0 until rows) {
            val hour = FROM / 60 + r
            if (hour % every == 0) textMid((if (hour % 12 == 0) 12 else hour % 12).toString(), tx0, bTop + r * rh + rh / 2, hrW, hrs, T.text2, W_B, 'c', nofit = true)
        }
        class Seg(val a: Int, val b: Int, val idx: Int, val t: Task, val first: Boolean) { var last = false; var l = 0; var n = 1 }
        val segs = HashMap<Int, MutableList<Seg>>()
        var idx = 0
        for (t in tasks) {
            if (t.s == null) continue
            var s = plStart(t.s); var e = s + ((t.e ?: t.s) - t.s)
            s = max(FROM, floor(s / 10.0).toInt() * 10); e = min(TO, ceil(e / 10.0).toInt() * 10)
            var first = true; var last: Seg? = null
            var row = (s - FROM) / 60
            while (row < rows && FROM + row * 60 < e) {
                val a = max(s, FROM + row * 60) - FROM - row * 60; val b = min(e, FROM + row * 60 + 60) - FROM - row * 60
                if (b > a) { last = Seg(a, b, idx, t, first); segs.getOrPut(row) { mutableListOf() }.add(last); first = false }
                row++
            }
            last?.last = true; idx++
        }
        // 투명 모양: 서로 다른 할 일은 투명도 차이로 구분 (가장 진한 것도 0.5라서 블록 위 이름이 읽힌다)
        val alphas = if (sc.inkDark) floatArrayOf(0.14f, 0.24f, 0.34f) else floatArrayOf(0.22f, 0.36f, 0.50f)
        val sgs = min(S_NAME * u, rh * 0.72f)
        // 줄마다 겹치는 할 일끼리 칸을 나눠 쓴다
        for (row in 0 until rows) {
            val sg = (segs[row] ?: continue).sortedWith(compareBy<Seg> { it.a }.thenByDescending { it.b })
            val lanes = ArrayList<Int>()
            for (s in sg) { var L = 0; while (L < lanes.size && lanes[L] > s.a) L++; if (L == lanes.size) lanes.add(s.b) else lanes[L] = s.b; s.l = L }
            for (s in sg) s.n = max(1, lanes.size)
        }
        // 한 할 일이 여러 시간 줄에 걸치면 줄마다 따로 그리지 않고 하나의 도형으로 합쳐 그린다 (이음선 없음)
        val byTask = segs.flatMap { (row, list) -> list.map { row to it } }.groupBy { it.second.idx }
        for ((_, list0) in byTask.toSortedMap()) {
            val list = list0.sortedBy { it.first }
            val n = list.size; val xs = FloatArray(n); val ws = FloatArray(n); val ys = FloatArray(n); val hs = FloatArray(n)
            list.forEachIndexed { i, (row, s) ->
                xs[i] = gx + gw * s.a / 60f + 0.6f; ws[i] = gw * (s.b - s.a) / 60f - 1.2f
                val top = bTop + row * rh + rh * s.l / s.n; val bot = top + rh / s.n
                ys[i] = top + (if (i == 0) 0.8f else 0f); hs[i] = bot - (if (i == n - 1) 0.8f else 0f) - ys[i]
            }
            val rects = FloatArray(n * 8)
            for (i in 0 until n) {
                val rad = max(0f, min(3.5f * u, min(ws[i] / 2, hs[i] / 2))); val r = xs[i] + ws[i]
                // 바깥으로 드러난 모서리만 둥글게: 위(아래) 줄 조각이 덮지 않는 쪽
                val tl = if (i == 0 || xs[i - 1] > xs[i] + rad) rad else 0f
                val tr = if (i == 0 || xs[i - 1] + ws[i - 1] < r - rad) rad else 0f
                val bl = if (i == n - 1 || xs[i + 1] > xs[i] + rad) rad else 0f
                val br = if (i == n - 1 || xs[i + 1] + ws[i + 1] < r - rad) rad else 0f
                val o = i * 8
                rects[o] = xs[i]; rects[o + 1] = ys[i]; rects[o + 2] = ws[i]; rects[o + 3] = hs[i] + (if (i < n - 1) 0.5f else 0f)   // 아래 조각과 살짝 겹친다
                rects[o + 4] = tl; rects[o + 5] = tr; rects[o + 6] = br; rects[o + 7] = bl
            }
            val t = list[0].second.t; val k = ((t.k % 6) + 6) % 6
            val fill = if (T.glass) withAlpha(T.text, alphas[list[0].second.idx % 3]) else T.plb[k]
            g.fillUnion(rects, if (t.x) withAlpha(fill, 0.5f) else fill)
            if (ws[0] > 14 * u && !thin && hs[0] >= sgs * 1.15f) {
                val c = if (T.glass) T.text else T.plf[k]
                textMid(t.t, xs[0] + 3 * u, ys[0] + hs[0] / 2, ws[0] - 5 * u, sgs, if (t.x) withAlpha(c, 0.55f) else c)
            }
        }
    }

    /* ---------- 이번 달 달력 ---------- */
    private class Marks(val hol: Boolean, val spc: Boolean, val due: Boolean, val left: Int)
    private fun calMarks(day: Day) = Marks(
        day.names.any { it.h }, day.names.any { it.c != "due" && !it.h && !it.r }, day.names.any { it.c == "due" },
        day.left ?: day.tasks.count { !it.x }
    )
    private fun rangeAt(data: Data, iso: String) = data.ranges.firstOrNull { it.from <= iso && iso <= it.to }
    /** 달력 칸에 적을 이름: 특별한 날 → 공휴일 → 마감일 (기간은 띠로 그리므로 뺀다) */
    private fun cellNames(day: Day): List<Name> {
        val ns = day.names.filter { !it.r && it.n.isNotEmpty() }
        return ns.filter { it.c != "due" && !it.h } + ns.filter { it.h } + ns.filter { it.c == "due" && !it.h }
    }
    private fun nameColor(x: Name) = if (x.h || x.c == "red") T.sun else if (x.c == "due") T.due else T.spc
    private fun longDate(iso: String): String { val d = dateOf(iso); return "${d.monthValue}월 ${d.dayOfMonth}일 ${WD[wdOf(d)]}요일" }
    private fun byTime(list: List<Task>): List<Task> =
        list.withIndex().sortedWith(compareBy<IndexedValue<Task>> { if (it.value.s != null) 0 else 1 }.thenBy { it.value.s ?: 0 }.thenBy { it.index }).map { it.value }

    /** 가장 가까운 남은 할 일 n개: 오늘은 아직 안 지난 시간 일 → 시간 없는 일 → 지난 시간 일, 그다음 내일부터 차례로 */
    private fun nearTasks(data: Data, n: Int): List<Pair<Task, String>> {
        val out = ArrayList<Pair<Task, String>>()
        var i = 0
        while (i < 15 && out.size < n) {
            val iso = addDays(today, i); val day = data.days.firstOrNull { it.date == iso }
            if (day != null) {
                var left = byTime(day.tasks.filter { !it.x })
                if (i == 0) {
                    val up = left.filter { it.s != null && (it.e ?: it.s) > sc.nowMin }
                    left = up + left.filter { it.s == null } + left.filter { it.s != null && it !in up }
                }
                left.forEach { out.add(it to iso) }
            }
            i++
        }
        return out.take(n)
    }
    private fun nearLabel(x: Pair<Task, String>): String =
        (if (x.second != today) "${dateOf(x.second).dayOfMonth}일 " else "") + (x.first.s?.let { clock(it) + " " } ?: "") + x.first.t.ifEmpty { "제목 없음" }

    /**
     * 이번 달 달력.
     * 보통: 달 이름과 D-day 칩은 카드 위쪽 바깥 줄, 달력 전체는 가는 테두리 카드.
     *       날짜 숫자는 칸의 왼쪽 위, 그 아래에 이름을 한 줄씩. 높이가 모자라면 이름 줄이 먼저 줄어든다.
     * mini: 중간 크기용. 카드 안에 "12월"과 숫자만.
     */
    private fun calendar(
        u: Float, X: Float, Y: Float, Wc: Float, Hc: Float, data: Data,
        mini: Boolean = false, chips: Int = 1, marks: Boolean = false, maxNames: Int = 3
    ) {
        val gr = monthGrid(today)
        var cardY = Y; var cardH = Hc
        if (!mini) {
            val headH = rnd(24 * u); val tS = S_TITLE * u
            val titleW = textMid("${gr.year}년 ${gr.month}월", X + 3 * u, Y + headH / 2 - 1.5f * u, Wc * 0.6f, tS, T.text, W_B)
            val cs = S_CHIP * u; val chh = rnd(18 * u); val gc = 5 * u; val room = Wc - titleW - 14 * u
            val list = ArrayList<Triple<String, Float, Int>>(); var tot = 0f
            for (x in sortedDdays(data).take(chips)) {
                val label = x.n + " " + ddLabel(x.d); val cw = min(chipW(label, cs, chh), Wc * 0.45f)
                if (tot + (if (list.isNotEmpty()) gc else 0f) + cw > room) break
                tot += (if (list.isNotEmpty()) gc else 0f) + cw; list.add(Triple(label, cw, x.d))
            }
            var cx = X + Wc - tot
            for (c in list) { ddChip(cx, Y + (headH - chh) / 2 - 1.5f * u, c.second, chh, c.first, c.third, cs, u); cx += c.second + gc }
            cardY = Y + headH; cardH = Hc - headH
        }
        card(X, cardY, Wc, cardH, u)
        val ip = (if (mini) 5 else 6) * u; val hx = X + ip; val hw = Wc - ip * 2; val colW = hw / 7
        var y0 = cardY + (if (mini) 4 else 5) * u
        if (mini) {
            val tS = 12 * u
            text("${gr.month}월", hx + 3 * u, y0, hw, tS, T.text, W_B)
            if (marks) sortedDdays(data).firstOrNull()?.let { x ->      // 작은 달력 위젯: 가장 가까운 D-day 칩 하나
                val label = x.n + " " + ddLabel(x.d); val cs = 8 * u; val chh = rnd(14 * u)
                val cw = min(chipW(label, cs, chh), hw - tw("${gr.month}월", tS, W_B) - 10 * u)
                if (cw > 30 * u) ddChip(hx + hw - cw, y0 + (tS * 1.2f - chh) / 2, cw, chh, label, x.d, cs, u)
            }
            y0 += tS * 1.3f
        }
        val wdS = (if (mini) 8f else S_WD) * u
        for (i in 0 until 7) text(WD[i], hx + i * colW, y0, colW, wdS, withAlpha(if (i == 0) T.sun else if (i == 6) T.sat else T.text, if (T.glass) 0.62f else 0.75f), W_R, 'c', nofit = true)
        // 날짜 칸: 남은 높이를 주 수로 나눠 꽉 채운다
        val gy = y0 + wdS * 1.5f; val gBot = cardY + cardH - 4 * u; val rowH = (gBot - gy) / gr.weeks
        val numS = if (mini) min(11 * u, rowH * (if (marks) 0.5f else 0.62f)) else min(S_NUM * u, rowH * 0.56f)
        val mS = clampF(rowH * 0.19f, 6.5f * u, S_NAME * u); val lineH = mS * 1.3f
        val nTop = 2.5f * u + numS * 1.22f                                  // 칸 위에서 첫 이름 줄까지
        val nl = if (mini) 0 else max(0, min(maxNames, floor((rowH - nTop - 1 * u) / lineH).toInt()))
        for (i in 0 until gr.weeks * 7) {
            val iso = addDays(gr.from, i); val d = dateOf(iso); val wd = wdOf(d); val day = dayOf(data, iso); val m = calMarks(day)
            val cx = hx + (i % 7) * colW; val cy = gy + (i / 7) * rowH; val inM = d.monthValue == gr.month
            fun fade(c: Int) = if (inM) c else withAlpha(c, 0.38f)
            if (iso == today) todayBox(cx + 1 * u, cy + 0.5f * u, colW - 2 * u, rowH - 1 * u, 6 * u)
            val rg = rangeAt(data, iso)
            if (rg != null) {       // 기간: 이름 줄 높이의 옅은 띠로 잇는다. 시작과 끝(또는 줄의 끝)만 둥글다
                val st = rg.from == iso || wd == 0; val en = rg.to == iso || wd == 6
                val by: Float; val bh: Float
                if (mini) { by = cy + 2 * u; bh = rowH - 4 * u } else if (nl > 0) { by = cy + nTop; bh = lineH - 1 * u } else { by = cy + rowH - 4 * u; bh = 2.5f * u }
                val rad = min(bh / 2, 4 * u); val band = if (rg.red) T.bandRed else T.band
                val l = if (st) 2.5f * u else 0f; val r = if (en) 2.5f * u else 0f
                rr4(cx + l, by, colW - l - r, bh, if (st) rad else 0f, if (en) rad else 0f, if (en) rad else 0f, if (st) rad else 0f, fade(band))
                if (st && nl > 0) {     // 시작 칸과 주가 바뀌는 첫 칸에 이름
                    val span = min(dayDiff(iso, rg.to), 6 - wd) + 1
                    textMid(rg.n, cx + 4.5f * u, by + bh / 2, colW * span - 8 * u, mS, fade(if (rg.red) T.sun else T.spc), W_M)
                }
            }
            val red = m.hol || wd == 0 || day.color == "red"
            val col = fade(if (day.color == "spc") T.spc else if (red) T.sun else if (wd == 6) T.sat else T.text)
            val num = d.dayOfMonth.toString()
            if (mini && marks) {     // 숫자 아래 ★ ! • 한 줄
                val mk = (if (m.spc) "★" else "") + (if (m.due) "!" else "") + (if (m.left > 0) "•" else "")
                val ms = min(6.5f * u, rowH * 0.27f); val ty = cy + (rowH - numS * 1.15f - ms * 1.1f) / 2
                text(num, cx, ty, colW, numS, col, if (red) W_B else W_R, 'c', nofit = true)
                if (mk.isNotEmpty()) text(mk, cx, ty + numS * 1.15f, colW, ms, fade(T.text2), W_B, 'c', nofit = true)
                continue
            }
            if (mini) { textMid(num, cx, cy + rowH / 2, colW, numS, col, if (red) W_B else W_R, 'c', nofit = true); continue }
            // 왼쪽 위 날짜 숫자. 남은 할 일 수는 숫자에 붙여서 "•2" (이름 줄이 없을 만큼 낮으면 ★ ! 표시도 함께)
            val nx = cx + 4 * u; val ty = cy + 2.5f * u
            val nw = text(num, nx, ty, colW - 5 * u, numS, col, if (red) W_B else W_R, nofit = true)
            var ex = ""
            if (nl == 0) { if (m.spc) ex += "★"; if (m.due) ex += "!" }
            if (inM && m.left > 0) ex += "•${m.left}"
            if (ex.isNotEmpty()) { val es = min(mS, numS * 0.68f); text(ex, nx + nw + 1.5f * u, ty + (numS - es) * 0.8f, colW - 5 * u - nw - 2 * u, es, fade(T.text2), W_M) }
            if (nl > 0) {
                val list = cellNames(day); val first = if (rg != null) 1 else 0
                for (k in first until nl) {
                    val x = list.getOrNull(k - first) ?: break
                    val s = if (k == nl - 1 && list.size > nl - first) x.n + "…" else x.n
                    text(s, nx, cy + nTop + k * lineH + (lineH - 1 * u - mS * 1.2f) / 2, colW - 6.5f * u, mS, fade(nameColor(x)))
                }
            }
        }
    }

    /* ================= main: 통합 위젯 =================
       세로로 긴 크기: 위 약 45% 달력 · 날짜 제목 한 줄 · 아래 약 45% TASKS(58%) | TIME TABLE(42%).
       그보다 낮으면 날짜 제목 줄을 빼고(달력 50%), 달력의 이름 줄이 높이에 맞춰 줄어든다. */
    fun drawMainFull(W: Float, H: Float, data: Data, tall: Boolean) {
        val u = clampF(if (tall) W / REF_W else min(W / REF_W, H / 330f), 0.72f, 1.3f)
        val pad = rnd(11 * u); val gap = rnd(7 * u); val bottom = rnd(13 * u)       // 아래 여백에 갱신 시각이 들어간다
        val iw = W - pad * 2; val ih = H - pad - bottom
        val calH = rnd(ih * (if (tall) 0.47f else 0.5f))
        calendar(u, pad, pad, iw, calH, data, chips = if (tall || W >= 300f) 3 else 1)
        val day = dayOf(data, today)
        var y = pad + calH + gap
        if (tall) {
            val s1 = S_TITLE * u; val s2 = S_CHIP * u; val lh = rnd(22 * u); val cy = y + lh / 2 - 1 * u
            val w1 = textMid(longDate(today), pad + 3 * u, cy, iw * 0.62f, s1, T.text, W_B)
            var nx = pad + 3 * u + w1 + 8 * u
            for (x in cellNames(day) + day.names.filter { it.r && it.n.isNotEmpty() }) {
                if (nx > pad + iw - 24 * u) break
                nx += textMid(x.n, nx, cy + 1 * u, pad + iw - nx, s2, nameColor(x), W_M) + 7 * u
            }
            y += lh + rnd(4 * u)
        }
        val tkW = rnd((iw - gap) * 0.58f); val ttW = iw - gap - tkW; val ch = H - bottom - y
        tasksCard(u, pad, y, tkW, ch, day.tasks)
        timeCard(u, pad + tkW + gap, y, ttW, ch, day.tasks)
    }

    /** 작은 크기: 오늘 날짜 · 요일, 남은 할 일 개수, 가장 가까운 할 일 두 개 */
    fun drawMainSmall(W: Float, H: Float, data: Data) {
        val u = clampF(min(W / 158, H / 158), 0.8f, 1.3f); val pad = rnd(9 * u); val dt = dateOf(today); val wd = wdOf(dt)
        val iw = W - pad * 2; val ih = H - pad - rnd(12 * u)
        card(pad, pad, iw, ih, u)
        val x = pad + 10 * u; val w = iw - 20 * u
        var y = pad + 8 * u
        val dS = 14 * u; val wS = 10 * u; val dStr = "${dt.monthValue}월 ${dt.dayOfMonth}일"
        // 날짜와 요일이 한 줄에 다 안 들어가면 요일을 "토"처럼 줄인다
        val wStr = if (tw(dStr, dS, W_B) + 6 * u + tw(WD[wd] + "요일", wS) <= w) WD[wd] + "요일" else WD[wd]
        text(dStr, x, y, w - tw(wStr, wS) - 4 * u, dS, T.text, W_B)
        text(wStr, x, y + (dS - wS) * 0.7f, w, wS, if (wd == 0) T.sun else if (wd == 6) T.sat else T.text2, W_R, 'r')
        y += dS * 1.5f
        val left = calMarks(dayOf(data, today)).left; val nS = min(24 * u, ih * 0.2f); val lS = 9 * u
        text("남은 할 일", x, y + (nS - lS) * 0.75f, w, lS, T.text2)
        val uS = 10.5f * u; val uW = tw("개", uS)
        text("개", x, y + (nS - uS) * 0.75f, w, uS, T.text2, W_R, 'r')
        text(left.toString(), x, y, w - uW - 3 * u, nS, T.dd, W_B, 'r', nofit = true)
        y += nS * 1.3f
        // 가장 가까운 할 일 두 줄: 남은 높이를 반씩
        val near = nearTasks(data, 2); val rowH = (pad + ih - 5 * u - y) / 2
        val fs = min(10.5f * u, rowH * 0.5f); val cd = min(9.5f * u, rowH * 0.46f)
        for (i in 0 until 2) {
            val ry = y + i * rowH; val cy = ry + rowH / 2
            hline(x, x + w, ry, T.line)
            val t = near.getOrNull(i)
            if (t == null) { if (i == 0) textMid("남은 할 일이 없어요", x, cy, w, fs, T.text3); continue }
            check(x + cd / 2 + 0.5f, cy, cd, false)
            textMid(nearLabel(t), x + cd + 5 * u, cy, w - cd - 5 * u, fs, T.text)
        }
    }

    /** 중간 크기: 왼쪽 이번 달 달력(숫자만), 오른쪽 오늘 할 일 */
    fun drawMainMedium(W: Float, H: Float, data: Data) {
        val u = clampF(min(W / REF_W, H / 160), 0.8f, 1.25f); val pad = rnd(9 * u); val gap = rnd(7 * u)
        val iw = W - pad * 2; val ih = H - pad - rnd(12 * u); val calW = rnd((iw - gap) * 0.48f)
        calendar(u, pad, pad, calW, ih, data, mini = true)
        tasksCard(u, pad + calW + gap, pad, iw - calW - gap, ih, dayOf(data, today).tasks, 5)
    }


    /* ================= 나머지 네 종류: 내용은 아이폰 위젯의 day · week · month · dday와 같다 ================= */
    private fun todayNames(day: Day): List<Name> = cellNames(day) + day.names.filter { it.r && it.n.isNotEmpty() }

    /** 머리 줄: 왼쪽 굵은 제목(옆에 작은 이름들), 오른쪽 D-day 칩 */
    private fun headRow(u: Float, X: Float, Y: Float, Wc: Float, headH: Float, title: String, tS: Float, names: List<Name>, data: Data, chips: Int, cs: Float) {
        val cy = Y + headH / 2 - 1.5f * u
        val titleW = textMid(title, X + 3 * u, cy, Wc * 0.62f, tS, T.text, W_B)
        val chh = rnd(cs * 1.8f); val gc = 5 * u; val room = Wc - titleW - 14 * u
        val list = ArrayList<Triple<String, Float, Int>>(); var tot = 0f
        for (x in sortedDdays(data).take(chips)) {
            val label = x.n + " " + ddLabel(x.d); val cw = min(chipW(label, cs, chh), Wc * 0.45f)
            if (tot + (if (list.isNotEmpty()) gc else 0f) + cw > room) break
            tot += (if (list.isNotEmpty()) gc else 0f) + cw; list.add(Triple(label, cw, x.d))
        }
        var cx = X + Wc - tot
        for (c in list) { ddChip(cx, Y + (headH - chh) / 2 - 1.5f * u, c.second, chh, c.first, c.third, cs, u); cx += c.second + gc }
        var nx = X + 3 * u + titleW + 8 * u; val limit = X + Wc - tot - (if (tot > 0f) 8 * u else 0f)
        for (x in names) {
            if (nx > limit - 20 * u) break
            nx += textMid(x.n, nx, cy + 1 * u, limit - nx, cs, nameColor(x), W_M) + 7 * u
        }
    }

    /* ---------- day: 앱의 하루 페이지처럼. 맨 위 날짜 · D-day 칩, 이름 한 줄(있을 때만), TASKS | TIME TABLE ---------- */
    fun drawDay(W: Float, H: Float, data: Data) {
        val mode = modeOf(W, H); val day = dayOf(data, today)
        if (mode == "small") { drawDaySmall(W, H, day); return }
        val med = mode == "medium"
        val u = clampF(if (mode == "tall") W / REF_W else min(W / REF_W, H / (if (med) 160f else 330f)), 0.72f, 1.3f)
        val pad = rnd((if (med) 9 else 11) * u); val gap = rnd(7 * u); val bottom = rnd((if (med) 12 else 13) * u); val iw = W - pad * 2
        val headH = rnd((if (med) 20 else 24) * u); val nm = todayNames(day)
        // 중간 크기는 이름을 날짜 옆에 붙이고 이름 줄을 따로 두지 않는다
        headRow(u, pad, pad, iw, headH, longDate(today), (if (med) 13f else S_TITLE) * u, if (med) nm else emptyList(), data, 2, (if (med) 8.5f else S_CHIP) * u)
        var y = pad + headH + (if (med) 1 else 2) * u
        if (!med && nm.isNotEmpty()) {
            var nx = pad + 3 * u
            for (x in nm) { if (nx > pad + iw - 20 * u) break; nx += text(x.n, nx, y, pad + iw - nx, S_CHIP * u, nameColor(x), W_M) + 8 * u }
            y += rnd(18 * u)
        }
        val tkW = rnd((iw - gap) * (if (med) 0.64f else 0.58f)); val ch = H - bottom - y
        tasksCard(u, pad, y, tkW, ch, day.tasks, if (med) 5 else 99)
        timeCard(u, pad + tkW + gap, y, iw - gap - tkW, ch, day.tasks)
    }

    /** day 작은 크기: 날짜 줄 · 오늘 할 일(시간순). 남는 줄은 빈 줄로 채운다 */
    private fun drawDaySmall(W: Float, H: Float, day: Day) {
        val u = clampF(min(W / 158, H / 158), 0.8f, 1.3f); val pad = rnd(9 * u); val dt = dateOf(today)
        val iw = W - pad * 2; val ih = H - pad - rnd(12 * u)
        card(pad, pad, iw, ih, u)
        val x0 = pad + 9 * u; val x1 = pad + iw - 9 * u; val hh = 24 * u
        val w1 = textMid("${dt.monthValue}월 ${dt.dayOfMonth}일 ${WD[wdOf(dt)]}", x0, pad + 3 * u + hh / 2, x1 - x0, 13 * u, T.text, W_B)
        var nx = x0 + w1 + 6 * u
        for (x in todayNames(day)) { if (nx > x1 - 16 * u) break; nx += textMid(x.n, nx, pad + 3 * u + hh / 2 + 1 * u, x1 - nx, 8.5f * u, nameColor(x), W_M) + 5 * u }
        val bTop = pad + 3 * u + hh; val bH = pad + ih - 5 * u - bTop
        val N = max(2, (bH / (24 * u)).roundToInt()); val lh = bH / N
        val tasks = byTime(day.tasks); val show = if (tasks.size > N) tasks.subList(0, N - 1) else tasks
        val fs = min(10.5f * u, lh * 0.5f); val cd = min(9.5f * u, lh * 0.46f)
        for (i in 0 until N) {
            val ly = bTop + i * lh; val cy = ly + lh / 2 + 0.3f
            hline(x0, x1, ly, T.line)
            val t = show.getOrNull(i)
            if (t == null) {
                if (i == N - 1 && tasks.size > N) textMid("+${tasks.size - (N - 1)}개", x0, cy, x1 - x0, fs, T.text2)
                else if (i == 0 && tasks.isEmpty()) textMid("오늘 할 일이 없어요", x0, cy, x1 - x0, fs, T.text3)
                continue
            }
            check(x0 + cd / 2 + 0.5f, cy, cd, t.x)
            textMid((t.s?.let { clock(it) + " " } ?: "") + t.t.ifEmpty { "제목 없음" }, x0 + cd + 5 * u, cy, x1 - x0 - cd - 5 * u, fs, if (t.x) T.done else T.text)
        }
    }

    /* ---------- week: 오늘부터 8일. 중간 크기는 8칸 한 줄, 그 밖은 4칸씩 두 줄. 칸마다 요일 · 날짜 · 이름 · 남은 할 일 ---------- */
    fun drawWeek(W: Float, H: Float, data: Data) {
        val mode = modeOf(W, H); val two = mode != "medium"; val cols = if (two) 4 else 8; val rows = if (two) 2 else 1
        val big = mode == "large" || mode == "tall"          // 할 일 제목은 큰 크기에서만 (작은 · 중간 크기는 그대로)
        val pad = 9f; val gap = 5f; val iw = W - pad * 2; val ih = H - pad - 13f
        val cw = (iw - gap * (cols - 1)) / cols; val chh = (ih - gap * (rows - 1)) / rows
        val k = max(0.6f, min(clampF(cw / 40f, 0.75f, 1.4f), (chh - 10f) / 58f))       // 칸 폭 기준, 칸 높이를 넘지 않게
        for (i in 0 until cols * rows) {
            val iso = addDays(today, i); val d = dateOf(iso); val wd = wdOf(d); val day = dayOf(data, iso); val m = calMarks(day); val isToday = iso == today
            val x = pad + (i % cols) * (cw + gap); val y = pad + (i / cols) * (chh + gap); val r = 10 * k
            if (isToday && T.glass) todayBox(x, y, cw, chh, r)
            else { card(x, y, cw, chh, k, r); if (isToday) strokeRR(x + 0.6f, y + 0.6f, cw - 1.2f, chh - 1.2f, r, T.todayRing, 1.3f) }
            val red = m.hol || wd == 0 || day.color == "red"
            var ty = y + 6 * k
            text(WD[wd], x, ty, cw, 9.5f * k, if (red) T.sun else if (wd == 6) T.sat else if (isToday) T.text else T.text2, if (isToday) W_B else W_R, 'c', nofit = true)
            ty += 9.5f * k * 1.4f
            text(d.dayOfMonth.toString(), x, ty, cw, 16 * k, if (day.color == "spc") T.spc else if (red) T.sun else if (wd == 6) T.sat else T.text, if (isToday || red) W_B else W_M, 'c', nofit = true)
            ty += 16 * k * 1.3f
            val names = day.names.filter { it.n.isNotEmpty() }
            if (names.isNotEmpty()) {
                val s = fit(names.joinToString(" · ") { it.n }, 8 * k, cw - 6 * k, W_R)
                text(s, x + 3 * k, ty, cw - 6 * k, 8 * k, nameColor(names[0]), W_R, 'c', nofit = true)
                ty += 8 * k * 1.45f
            }
            // 맨 아래: 남은 할 일 "○3", 다 끝냈으면 흐린 ✓
            val total = max(day.total, day.tasks.size); val cs = 9.5f * k; val cy = y + chh - 6 * k - cs * 0.62f
            // 큰 크기에서 칸에 세로 공간이 남으면: 이름과 개수 사이에 그날 할 일 제목을 작은 글씨로, 들어가는 만큼 (안 끝난 일 먼저)
            if (big && day.tasks.isNotEmpty()) {
                val fs = 7f * k; val lh = fs * 1.42f; val top = ty + 3 * k
                val bot = if (m.left > 0 || total > 0) cy - cs * 0.62f - 3 * k else y + chh - 6 * k
                val n = floor((bot - top) / lh).toInt()
                if (n >= 1) {
                    val list = byTime(day.tasks).let { all -> all.filter { !it.x } + all.filter { it.x } }
                    hline(x + 6 * k, x + cw - 6 * k, top - 1.5f * k, T.line)
                    for ((j, t) in list.take(n).withIndex())
                        text(t.t.ifEmpty { "제목 없음" }, x + 6 * k, top + j * lh + (lh - fs) / 2, cw - 12 * k, fs, if (t.x) T.done else T.text2, W_R)
                }
            }
            if (m.left > 0) {
                val lab = m.left.toString(); val lw = tw(lab, cs, W_B); val cd = cs * 0.85f; val gx = x + (cw - cd - 2.5f * k - lw) / 2
                check(gx + cd / 2, cy, cd, false)
                textMid(lab, gx + cd + 2.5f * k, cy, lw + 1, cs, T.text, W_B, nofit = true)
            } else if (total > 0) check(x + cw / 2, cy, cs * 0.9f, true)
        }
    }

    /* ---------- month: 달력만. 작은 크기는 숫자 달력(★ ! •), 중간 크기는 숫자 달력 + 다가오는 날, 그 밖은 칸마다 이름 ---------- */
    fun drawMonthWidget(W: Float, H: Float, data: Data) {
        when (val mode = modeOf(W, H)) {
            "small" -> {
                val u = clampF(min(W / 158, H / 158), 0.8f, 1.3f); val pad = rnd(8 * u)
                calendar(u, pad, pad, W - pad * 2, H - pad - rnd(12 * u), data, mini = true, marks = true)
            }
            "medium" -> {
                val u = clampF(min(W / REF_W, H / 160), 0.8f, 1.25f); val pad = rnd(9 * u); val gap = rnd(7 * u)
                val iw = W - pad * 2; val ih = H - pad - rnd(12 * u); val calW = rnd((iw - gap) * 0.5f)
                calendar(u, pad, pad, calW, ih, data, mini = true)
                upcomingCard(u, pad + calW + gap, pad, iw - calW - gap, ih, data)
            }
            else -> {
                val tall = mode == "tall"
                val u = clampF(if (tall) W / REF_W else min(W / REF_W, H / 330f), 0.72f, 1.3f); val pad = rnd(11 * u)
                calendar(u, pad, pad, W - pad * 2, H - pad - rnd(13 * u), data, chips = if (tall || W >= 300f) 3 else 2, maxNames = 4)
            }
        }
    }

    private class Up(val iso: String, val lab: String, val n: String, val k: Int, val red: Boolean)
    /** 이번 달의 다가오는 날 n개 (오늘부터 말일까지, 가까운 순서). k: 0 특별한 날 · 1 공휴일 · 2 마감일. 진행 중인 기간은 "12/15~" */
    private fun monthUpcoming(data: Data, n: Int): List<Up> {
        val d0 = dateOf(today); val end = d0.withDayOfMonth(d0.lengthOfMonth()).toString(); val out = ArrayList<Up>()
        fun md(iso: String) = "${iso.substring(5, 7).toInt()}/${iso.substring(8, 10).toInt()}"
        for (x in data.ranges) if (x.to >= today && x.from <= end) out.add(Up(if (x.from < today) today else x.from, md(x.from) + (if (x.from < today) "~" else ""), x.n, 0, x.red))
        var iso = today
        while (iso <= end) {
            for (o in cellNames(dayOf(data, iso))) out.add(Up(iso, md(iso), o.n, if (o.h) 1 else if (o.c == "due") 2 else 0, o.c == "red"))
            iso = addDays(iso, 1)
        }
        return out.sortedWith(compareBy<Up> { it.iso }.thenBy { it.k }).take(n)
    }
    /** 다가오는 날 카드 (month 중간 크기 오른쪽): "다가오는 날" · D-day 칩, 5줄 "12/25 성탄절" */
    private fun upcomingCard(u: Float, X: Float, Y: Float, Wc: Float, Hc: Float, data: Data) {
        card(X, Y, Wc, Hc, u)
        val ip = 9 * u; val hh = 19 * u; val x0 = X + ip; val x1 = X + Wc - ip
        val lw = textMid("다가오는 날", x0, Y + 3 * u + hh / 2, x1 - x0, S_HEAD * u, T.text2, W_B)
        sortedDdays(data).firstOrNull()?.let { x ->
            val label = x.n + " " + ddLabel(x.d); val cs = 8 * u; val chh = rnd(14 * u); val cw = min(chipW(label, cs, chh), x1 - x0 - lw - 6 * u)
            if (cw > 30 * u) ddChip(x1 - cw, Y + 3 * u + (hh - chh) / 2, cw, chh, label, x.d, cs, u)
        }
        val bTop = Y + 3 * u + hh; val bH = Y + Hc - 5 * u - bTop
        val N = 5; val lh = bH / N; val fs = min(10.5f * u, lh * 0.56f)
        val list = monthUpcoming(data, N)
        for (i in 0 until N) {
            val ly = bTop + i * lh; val cy = ly + lh / 2 + 0.3f
            hline(x0, x1, ly, T.line)
            val x = list.getOrNull(i)
            if (x == null) { if (i == 0) textMid("이번 달 남은 날이 없어요", x0, cy, x1 - x0, fs, T.text3); continue }
            val w1 = textMid(x.lab, x0 + 1 * u, cy, (x1 - x0) * 0.4f, fs, T.text, W_B, nofit = true)
            val c = if (x.k == 1 || x.red) T.sun else if (x.k == 2) T.due else T.spc
            textMid((if (x.k == 2) "!" else if (x.k == 0) "★" else "") + x.n, x0 + w1 + 6 * u, cy, x1 - x0 - w1 - 6 * u, fs, c, if (x.k == 1) W_M else W_R)
        }
    }

    /* ---------- dday: 가까운 순서. 가장 가까운 것은 크게, 나머지는 한 줄씩 ---------- */
    fun drawDday(W: Float, H: Float, data: Data) {
        val list = sortedDdays(data)
        if (list.isEmpty()) { drawMessage(W, H, "D-day", "표시할 D-day가 없어요"); return }
        val small = W < 220f
        val u = clampF(if (small) W / 158 else W / REF_W, 0.8f, 1.25f); val pad = rnd(9 * u); val gap = rnd(6 * u)
        val iw = W - pad * 2; val ih = H - pad - rnd(13 * u)
        val fs = (if (small) 11f else 12f) * u; val big = (if (small) 20f else 24f) * u
        val heroH = min(ih, rnd(big * 1.25f + 18 * u))
        if (T.glass) todayBox(pad, pad, iw, heroH, rnd(14 * u)) else card(pad, pad, iw, heroH, u)
        val h0 = list[0]; val d0 = dateOf(h0.date); val lab0 = ddLabel(h0.d); val cy0 = pad + heroH / 2
        val lw0 = min(tw(lab0, big, W_B), iw * 0.6f); val nameW = iw - lw0 - 30 * u
        text(h0.n, pad + 11 * u, cy0 - (fs + 1) * 1.2f, nameW, fs + 1 * u, T.text, W_B)
        text("${d0.monthValue}월 ${d0.dayOfMonth}일 ${WD[wdOf(d0)]}", pad + 11 * u, cy0 + 2 * u, nameW, fs - 2.5f * u, T.text2)
        textMid(lab0, pad + iw - 12 * u - lw0, cy0, lw0 + 1, big, T.dd, W_B, 'r')
        val y = pad + heroH + gap; val restH = H - rnd(13 * u) - y
        if (restH < 20 * u) return
        card(pad, y, iw, restH, u)
        val n = max(1, (restH / (fs * 1.25f + 14 * u)).roundToInt()); val top = y + 3 * u; val lh = (restH - 6 * u) / n
        val x0 = pad + 11 * u; val x1 = pad + iw - 11 * u
        for (i in 0 until n) {
            val cy = top + i * lh + lh / 2
            if (i > 0) hline(x0, x1, top + i * lh, T.line)
            val x = list.getOrNull(i + 1) ?: continue
            val lab = ddLabel(x.d); val lw = tw(lab, fs, W_B)
            textMid(lab, x1 - lw, cy, lw + 1, fs, T.dd, W_B, nofit = true)
            textMid(x.n, x0, cy, x1 - x0 - lw - 8 * u, fs, T.text)
        }
    }

    /* ---------- 안내 문구 (연결 안 됨 · 아직 받은 내용 없음) ---------- */
    fun drawMessage(W: Float, H: Float, title: String, msg: String) {
        val u = clampF(min(H / 158, W / 158), 0.8f, 1.3f); val pad = rnd(11 * u)
        card(pad, pad, W - pad * 2, H - pad - rnd(13 * u), u)
        val x = pad + 12 * u; val w = W - pad * 2 - 24 * u
        text(title, x, pad + 11 * u, w, 12 * u, T.text, W_B)
        val fs = 10.5f * u; var y = pad + 31 * u; val bottom = H - rnd(13 * u) - 8 * u
        var line = ""
        fun flush() { if (line.isNotEmpty() && y + fs * 1.25f <= bottom) { text(line, x, y, w, fs, T.text2, nofit = true); y += fs * 1.35f }; line = "" }
        for (word in msg.split(' ')) {
            val next = if (line.isEmpty()) word else "$line $word"
            if (tw(next, fs) > w && line.isNotEmpty()) { flush(); line = word } else line = next
        }
        flush()
    }

    /* ---------- 구석: 마지막 갱신 시각 · 새로 고침 표시 (오른쪽 아래, 둥근 모서리 안쪽). 누르는 영역은 앱이 48dp로 따로 둔다 ---------- */
    fun drawStamp(W: Float, H: Float) {
        val c = withAlpha(T.text, if (T.glass) 0.5f else 0.42f)
        val right = W - max(14f, sc.corner * 0.6f); val cy = H - 6.6f; val r = 2.7f
        val cx = right - r - 0.5f
        g.arc(cx, cy, r, -20f, 280f, c, 0.85f)
        // 화살촉: 원호가 끝나는 곳(260도, 위쪽)에서 시계 방향으로
        val ex = cx - r * 0.174f; val ey = cy - r * 0.985f; val tx = 0.985f; val ty = -0.174f
        val px = ex + tx * 1.4f; val py = ey + ty * 1.4f
        g.polyline(floatArrayOf(px - tx * 2.1f - ty * 1.6f, py - ty * 2.1f + tx * 1.6f, px, py, px - tx * 2.1f + ty * 1.6f, py - ty * 2.1f - tx * 1.6f), c, 0.85f)
        if (sc.stamp.isNotEmpty()) textMid(sc.stamp, cx - r - 4f - 90f, cy, 90f, S_STAMP, c, W_R, 'r', nofit = true)
    }
}
