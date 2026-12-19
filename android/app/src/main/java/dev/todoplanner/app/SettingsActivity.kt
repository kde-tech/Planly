package dev.todoplanner.app

import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.enableEdgeToEdge
import androidx.core.content.ContextCompat
import androidx.core.graphics.ColorUtils
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * 앱 설정 화면 (웹 앱 설정 → "안드로이드 앱 · 설정"에서 열린다).
 * 지금은 위젯 연결 상태를 보여 주고 직접 갱신해 볼 수 있다.
 */
class SettingsActivity : ComponentActivity() {
    private lateinit var keyState: TextView
    private lateinit var lastState: TextView
    private lateinit var midnightState: TextView
    private lateinit var refreshBtn: Button

    private fun dp(v: Int) =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        val bg = ContextCompat.getColor(this, R.color.bar)
        val text = ContextCompat.getColor(this, R.color.text)
        val text2 = ContextCompat.getColor(this, R.color.text2)
        val card = ContextCompat.getColor(this, R.color.card)

        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(20), dp(20), dp(20))
        }
        col.addView(TextView(this).apply {
            setText(R.string.settings_title); setTextColor(text); textSize = 22f; typeface = Typeface.DEFAULT_BOLD
        })
        col.addView(TextView(this).apply {
            setText(R.string.settings_widget_section); setTextColor(text2); textSize = 13f
            setPadding(dp(4), dp(22), 0, dp(8))
        })

        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(6), dp(16), dp(6))
            background = GradientDrawable().apply { setColor(card); cornerRadius = dp(16).toFloat() }
        }
        fun row(label: Int): TextView {
            val value = TextView(this).apply { setTextColor(text2); textSize = 15f; gravity = Gravity.END }
            box.addView(LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(0, dp(12), 0, dp(12))
                addView(TextView(context).apply { setText(label); setTextColor(text); textSize = 15f })
                addView(value, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f).apply { marginStart = dp(12) })
            })
            return value
        }
        keyState = row(R.string.settings_key)
        lastState = row(R.string.settings_last)
        midnightState = row(R.string.settings_midnight)
        col.addView(box)

        refreshBtn = Button(this).apply {
            setText(R.string.settings_refresh)
            setOnClickListener { refreshNow() }
        }
        col.addView(refreshBtn, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(14) })
        col.addView(TextView(this).apply {
            setText(R.string.settings_hint); setTextColor(text2); textSize = 13f
            setPadding(dp(4), dp(12), dp(4), 0)
        })

        val scroll = ScrollView(this).apply { setBackgroundColor(bg); addView(col) }
        setContentView(scroll)
        ViewCompat.setOnApplyWindowInsetsListener(scroll) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(b.left, b.top, b.right, b.bottom)
            WindowInsetsCompat.CONSUMED
        }
        val light = ColorUtils.calculateLuminance(bg) > 0.5
        WindowCompat.getInsetsController(window, scroll).apply {
            isAppearanceLightStatusBars = light
            isAppearanceLightNavigationBars = light
        }
    }

    override fun onResume() {
        super.onResume()
        show()
    }

    private fun show() {
        keyState.setText(if (SecretStore.hasKey(this)) R.string.settings_key_yes else R.string.settings_key_no)
        val st = WidgetRepo.status(this)
        val fmt = SimpleDateFormat("M월 d일 HH:mm:ss", Locale.KOREA)
        lastState.text = when {
            st.result == WidgetRepo.Result.NO_KEY || st.result == null -> getString(R.string.settings_last_none)
            st.result == WidgetRepo.Result.UNAUTHORIZED -> getString(R.string.settings_last_unauth)
            st.result == WidgetRepo.Result.OFFLINE ->
                getString(R.string.settings_last_offline, if (st.lastOk > 0) fmt.format(Date(st.lastOk)) else "-")
            else -> fmt.format(Date(st.lastOk))
        }
        midnightState.text = midnightText()
    }

    /** 자정 갱신: 마지막으로 울린 시각과 다음 예약 (잘 도는지 확인용) */
    private fun midnightText(): String {
        val fmt = SimpleDateFormat("M월 d일 HH:mm:ss", Locale.KOREA)
        val fired = WidgetAlarm.firedAt(this); val armed = WidgetAlarm.armedFor(this)
        val last = if (fired > 0) getString(R.string.settings_midnight_last, fmt.format(Date(fired))) else getString(R.string.settings_midnight_never)
        val next = if (armed > 0) getString(R.string.settings_midnight_next, SimpleDateFormat("M월 d일 HH:mm", Locale.KOREA).format(Date(armed)))
        else getString(R.string.settings_midnight_off)
        return last + "\n" + next
    }

    private fun refreshNow() {
        refreshBtn.isEnabled = false
        refreshBtn.setText(R.string.settings_refreshing)
        WidgetUpdater.refresh(this) {
            refreshBtn.isEnabled = true
            refreshBtn.setText(R.string.settings_refresh)
            show()
        }
    }
}
