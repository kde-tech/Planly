package dev.todoplanner.app

import android.content.Context

/** 위젯마다 고른 모양: 투명(기본) / 진주빛, 투명일 때 글자색 밝게(기본) / 어둡게 */
object WidgetPrefs {
    const val GLASS = "glass"
    const val PEARL = "pearl"
    private fun prefs(ctx: Context) = ctx.applicationContext.getSharedPreferences("widget_prefs", Context.MODE_PRIVATE)

    fun style(ctx: Context, id: Int): String = prefs(ctx).getString("style.$id", GLASS) ?: GLASS
    fun inkDark(ctx: Context, id: Int): Boolean = prefs(ctx).getBoolean("inkDark.$id", false)
    fun save(ctx: Context, id: Int, style: String, inkDark: Boolean) =
        prefs(ctx).edit().putString("style.$id", style).putBoolean("inkDark.$id", inkDark).apply()
    fun remove(ctx: Context, id: Int) = prefs(ctx).edit().remove("style.$id").remove("inkDark.$id").apply()
}
