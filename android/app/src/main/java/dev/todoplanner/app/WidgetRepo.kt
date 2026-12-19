package dev.todoplanner.app

import android.content.Context
import java.net.HttpURLConnection
import java.net.URL
import java.time.LocalDate
import javax.net.ssl.HttpsURLConnection

/**
 * 위젯이 보여 줄 내용을 서버의 읽기 전용 주소(/api/widget)에서 받아 와 앱 전용 저장소에 보관한다.
 * 아이폰 위젯과 같은 두 범위를 받는다.
 *  - near : 오늘부터 8일 (하루 · 주간 · D-day 위젯)
 *  - month: 이번 달 달력 6주까지 (통합 · 달력 위젯)
 * 실패하면 마지막으로 받은 내용을 그대로 두고, 위젯이 "오프라인"이라고 표시한다.
 */
object WidgetRepo {
    private const val PREFS = "widget_cache"
    private const val TIMEOUT_MS = 8000
    const val DAYS_AHEAD = 7L

    enum class Result { OK, NO_KEY, UNAUTHORIZED, OFFLINE }

    /** 받아 둔 응답 한 벌: json = 서버 응답 그대로, at = 받은 시각, today = 그때의 오늘 */
    data class Slice(val json: String, val at: Long, val today: String)

    data class Status(val lastTry: Long, val lastOk: Long, val result: Result?)

    private fun prefs(ctx: Context) = ctx.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun near(ctx: Context): Slice? = slice(ctx, "near")
    fun month(ctx: Context): Slice? = slice(ctx, "month")

    private fun slice(ctx: Context, name: String): Slice? {
        val p = prefs(ctx)
        val json = p.getString("$name.json", null) ?: return null
        return Slice(json, p.getLong("$name.at", 0), p.getString("$name.today", "") ?: "")
    }

    fun status(ctx: Context): Status {
        val p = prefs(ctx)
        val r = p.getString("result", null)?.let { n -> Result.values().firstOrNull { it.name == n } }
        return Status(p.getLong("lastTry", 0), p.getLong("lastOk", 0), r)
    }

    /** 로그아웃: 위젯 내용과 기록을 모두 지운다 */
    fun clear(ctx: Context) {
        prefs(ctx).edit().clear().apply()
    }

    /** 달력 격자: 이번 달 1일이 든 주의 일요일부터, 필요한 주 수만큼 (아이폰 위젯의 monthGrid와 같다) */
    fun monthGrid(today: LocalDate): Pair<LocalDate, LocalDate> {
        val first = today.withDayOfMonth(1)
        val lead = first.dayOfWeek.value % 7            // 일요일 = 0
        val weeks = (lead + today.lengthOfMonth() + 6) / 7
        val from = first.minusDays(lead.toLong())
        return from to from.plusDays(weeks * 7L - 1)
    }

    /** 서버에서 새로 받는다. 네트워크를 쓰므로 반드시 백그라운드 스레드에서 부른다. */
    @Synchronized
    fun refresh(ctx: Context): Result {
        val now = System.currentTimeMillis()
        val key = SecretStore.getKey(ctx)
        if (key == null) {
            prefs(ctx).edit().clear().putLong("lastTry", now).putString("result", Result.NO_KEY.name).apply()
            return Result.NO_KEY
        }
        val today = LocalDate.now()
        val grid = monthGrid(today)
        val ranges = listOf(
            Triple("near", today, today.plusDays(DAYS_AHEAD)),
            Triple("month", grid.first, grid.second)
        )
        val edit = prefs(ctx).edit().putLong("lastTry", now)
        var result = Result.OK
        for ((name, from, to) in ranges) {
            val (code, body) = get(key, from, to, today)
            if (code == 200 && body != null) {
                edit.putString("$name.json", body).putLong("$name.at", System.currentTimeMillis())
                    .putString("$name.today", today.toString())
            } else if (code == 401) {
                // 키가 서버에서 지워졌다: 받아 둔 내용도 지운다. 앱을 열면 웹 앱이 새 키를 만들어 넘겨 준다.
                prefs(ctx).edit().clear().putLong("lastTry", now).putString("result", Result.UNAUTHORIZED.name).apply()
                return Result.UNAUTHORIZED
            } else {
                result = Result.OFFLINE
            }
        }
        if (result == Result.OK) edit.putLong("lastOk", System.currentTimeMillis())
        edit.putString("result", result.name).apply()
        return result
    }

    /** GET /api/widget — 키는 주소가 아니라 Authorization 헤더로만 보낸다 */
    private fun get(key: String, from: LocalDate, to: LocalDate, today: LocalDate): Pair<Int, String?> {
        var conn: HttpURLConnection? = null
        return try {
            val url = URL("${MainActivity.HOME}api/widget?from=$from&to=$to&detail=$today&t=${System.currentTimeMillis()}")
            conn = (url.openConnection() as HttpsURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = TIMEOUT_MS
                readTimeout = TIMEOUT_MS
                useCaches = false
                instanceFollowRedirects = false      // 다른 주소로 키가 넘어가지 않게
                setRequestProperty("Authorization", "Bearer $key")
                setRequestProperty("Accept", "application/json")
                setRequestProperty("Cache-Control", "no-cache, no-store")
            }
            val code = conn.responseCode
            if (code == 200) code to conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
            else code to null
        } catch (e: Exception) {
            -1 to null
        } finally {
            conn?.disconnect()
        }
    }
}
