package dev.todoplanner.app

import dev.todoplanner.draw.Data
import dev.todoplanner.draw.Day
import dev.todoplanner.draw.Dday
import dev.todoplanner.draw.Name
import dev.todoplanner.draw.Range
import dev.todoplanner.draw.Task
import org.json.JSONArray
import org.json.JSONObject

/** 서버 /api/widget 응답(JSON)을 그리기 코드의 모양으로 옮긴다 */
object WidgetData {
    private fun JSONObject.flag(name: String): Boolean = when (val v = opt(name)) {
        is Boolean -> v
        is Number -> v.toInt() != 0
        else -> false
    }
    private fun JSONObject.intOrNull(name: String): Int? = (opt(name) as? Number)?.toInt()
    private inline fun <T> JSONArray?.items(f: (JSONObject) -> T): List<T> {
        if (this == null) return emptyList()
        val out = ArrayList<T>(length())
        for (i in 0 until length()) optJSONObject(i)?.let { out.add(f(it)) }
        return out
    }

    private fun days(o: JSONObject): List<Day> = o.optJSONArray("days").items { d ->
        Day(
            date = d.optString("date"),
            color = d.optString("color"),
            names = d.optJSONArray("names").items { n -> Name(n.optString("n"), n.optString("c"), n.flag("r"), n.flag("h")) },
            left = d.intOrNull("left"),
            total = d.intOrNull("total") ?: 0,
            tasks = d.optJSONArray("tasks").items { t -> Task(t.optString("t"), t.intOrNull("s"), t.intOrNull("e"), t.flag("x"), t.intOrNull("k") ?: 0) }
        )
    }.filter { it.date.length == 10 }

    /** month = 이번 달 달력 범위, near = 오늘부터 8일. 같은 날짜는 할 일 내용이 있는 쪽을 쓴다. 둘 다 없으면 null */
    fun parse(monthJson: String?, nearJson: String?): Data? {
        val m = monthJson?.let { runCatching { JSONObject(it) }.getOrNull() }
        val n = nearJson?.let { runCatching { JSONObject(it) }.getOrNull() }
        val main = m ?: n ?: return null
        val byDate = LinkedHashMap<String, Day>()
        for (d in days(main)) byDate[d.date] = d
        if (m != null && n != null) for (d in days(n)) {
            val old = byDate[d.date]
            if (old == null || (old.tasks.isEmpty() && d.tasks.isNotEmpty())) byDate[d.date] = d
        }
        return Data(
            byDate.values.toList(),
            main.optJSONArray("ranges").items { r -> Range(r.optString("n"), r.optString("from"), r.optString("to"), r.flag("red")) }
                .filter { it.from.length == 10 && it.to.length == 10 },
            main.optJSONArray("ddays").items { d -> Dday(d.optString("n"), d.optString("date")) }.filter { it.date.length == 10 }
        )
    }
}
