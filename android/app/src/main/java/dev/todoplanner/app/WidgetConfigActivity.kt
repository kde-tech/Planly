package dev.todoplanner.app

import android.appwidget.AppWidgetManager
import android.content.Intent
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.util.TypedValue
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.ScrollView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.enableEdgeToEdge
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

/**
 * 위젯 설정 화면: 위젯을 홈 화면에 올릴 때 뜨고, 위젯을 길게 눌러 "설정"으로 다시 열 수 있다.
 * 모양(투명 · 진주빛)과, 투명일 때 글자색(밝게 · 어둡게)을 고른다.
 */
class WidgetConfigActivity : ComponentActivity() {
    private fun dp(v: Int) =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        val id = intent?.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
            ?: AppWidgetManager.INVALID_APPWIDGET_ID
        // "완료"를 누르지 않고 나가면 위젯을 올리지 않는다
        setResult(RESULT_CANCELED, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id))
        if (id == AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return }

        val bg = ContextCompat.getColor(this, R.color.bar)
        val text = ContextCompat.getColor(this, R.color.text)
        val text2 = ContextCompat.getColor(this, R.color.text2)
        val card = ContextCompat.getColor(this, R.color.card)
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(20), dp(20), dp(20), dp(20)) }
        col.addView(TextView(this).apply { setText(R.string.wcfg_title); setTextColor(text); textSize = 22f; typeface = Typeface.DEFAULT_BOLD })

        fun section(label: Int) = col.addView(TextView(this).apply {
            setText(label); setTextColor(text2); textSize = 13f; setPadding(dp(4), dp(22), 0, dp(8))
        })
        fun group(vararg items: Pair<Int, Int>): RadioGroup = RadioGroup(this).apply {
            orientation = RadioGroup.VERTICAL
            setPadding(dp(12), dp(6), dp(12), dp(6))
            background = GradientDrawable().apply { setColor(card); cornerRadius = dp(16).toFloat() }
            for ((vid, label) in items) addView(RadioButton(context).apply {
                this.id = vid; setText(label); setTextColor(text); textSize = 15f; minHeight = dp(48)
            }, ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
        }
        section(R.string.wcfg_style)
        val style = group(R.id.wcfg_glass to R.string.wcfg_glass, R.id.wcfg_pearl to R.string.wcfg_pearl)
        col.addView(style)
        section(R.string.wcfg_ink)
        val ink = group(R.id.wcfg_ink_light to R.string.wcfg_ink_light, R.id.wcfg_ink_dark to R.string.wcfg_ink_dark)
        col.addView(ink)
        val hint = TextView(this).apply { setText(R.string.wcfg_hint); setTextColor(text2); textSize = 13f; setPadding(dp(4), dp(12), dp(4), 0) }
        col.addView(hint)

        style.check(if (WidgetPrefs.style(this, id) == WidgetPrefs.PEARL) R.id.wcfg_pearl else R.id.wcfg_glass)
        ink.check(if (WidgetPrefs.inkDark(this, id)) R.id.wcfg_ink_dark else R.id.wcfg_ink_light)
        fun syncInk() {     // 글자색은 투명 모양에서만 고른다
            val on = style.checkedRadioButtonId == R.id.wcfg_glass
            for (i in 0 until ink.childCount) ink.getChildAt(i).isEnabled = on
            ink.alpha = if (on) 1f else 0.45f
        }
        syncInk()
        style.setOnCheckedChangeListener { _, _ -> syncInk() }

        col.addView(Button(this).apply {
            setText(R.string.wcfg_done)
            setOnClickListener {
                WidgetPrefs.save(
                    this@WidgetConfigActivity, id,
                    if (style.checkedRadioButtonId == R.id.wcfg_pearl) WidgetPrefs.PEARL else WidgetPrefs.GLASS,
                    ink.checkedRadioButtonId == R.id.wcfg_ink_dark
                )
                WidgetRender.update(this@WidgetConfigActivity, AppWidgetManager.getInstance(this@WidgetConfigActivity), id)
                WidgetUpdater.refresh(this@WidgetConfigActivity)        // 올리자마자 최신 내용으로
                setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id))
                finish()
            }
        }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(18) })

        val scroll = ScrollView(this).apply { setBackgroundColor(bg); addView(col) }
        setContentView(scroll)
        ViewCompat.setOnApplyWindowInsetsListener(scroll) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(b.left, b.top, b.right, b.bottom)
            insets
        }
    }
}
