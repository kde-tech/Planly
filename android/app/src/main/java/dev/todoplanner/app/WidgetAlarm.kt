package dev.todoplanner.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import java.time.LocalDate
import java.time.ZoneId

/**
 * 자정 직후에 위젯을 오늘 날짜로 넘기는 예약. 주기적으로 도는 작업은 없다:
 * 하루에 한 번 울리는 알람을 걸어 두고, 울릴 때마다(그리고 위젯을 다시 그릴 때마다) 다음 자정으로 다시 건다.
 *
 * 새 권한 없이 쓸 수 있는 "정확하지 않은 알람"만 쓴다. 두 개를 같이 건다.
 *  - 폰이 깊이 잠든 상태(절전)에서도 울리는 알람: 시스템이 조금 늦출 수 있다
 *  - 10분 창 알람: 폰이 깨어 있으면 자정부터 10분 안에 울린다
 * 먼저 울린 쪽이 일을 하고, 나중에 울린 쪽은 할 일이 없으면 그냥 지나간다.
 * (안드로이드 11 이하는 권한 없이도 정확한 알람을 쓸 수 있어 그쪽을 쓴다.)
 */
object WidgetAlarm {
    const val ACTION_MIDNIGHT = "dev.todoplanner.app.widget.MIDNIGHT"
    const val ACTION_MIDNIGHT_WINDOW = "dev.todoplanner.app.widget.MIDNIGHT_WINDOW"
    const val ACTION_RETRY = "dev.todoplanner.app.widget.RETRY"

    private const val PREFS = "widget_alarm"
    private const val AFTER_MIDNIGHT_MS = 2_000L          // 자정 2초 뒤
    private const val WINDOW_MS = 10 * 60_000L
    private const val RETRY_MS = 15 * 60_000L
    private const val MAX_RETRY = 3                       // 하루에 다시 시도하는 횟수의 한도

    private fun prefs(ctx: Context) = ctx.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    private fun pi(ctx: Context, action: String, code: Int): PendingIntent =
        PendingIntent.getBroadcast(
            ctx, code, Intent(ctx, WidgetTick::class.java).setAction(action),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

    /** 다음 자정(폰의 시간대 기준) 직후 */
    private fun nextMidnight(): Long =
        LocalDate.now().plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli() + AFTER_MIDNIGHT_MS

    /** 다음 자정 알람을 건다(이미 있으면 바꿔 건다). 홈 화면에 위젯이 하나도 없으면 걸지 않고 지운다. */
    fun arm(ctx: Context) {
        val app = ctx.applicationContext
        val am = app.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        try {
            if (!MainWidget.hasAny(app)) { cancel(app); return }
            val at = nextMidnight()
            if (Build.VERSION.SDK_INT < 31) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi(app, ACTION_MIDNIGHT, 10))
            } else {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi(app, ACTION_MIDNIGHT, 10))
                am.setWindow(AlarmManager.RTC_WAKEUP, at, WINDOW_MS, pi(app, ACTION_MIDNIGHT_WINDOW, 11))
            }
            prefs(app).edit().putLong("armedFor", at).apply()
        } catch (e: Throwable) {
            // 알람을 못 걸어도 앱은 그대로 돈다 (다음에 위젯을 그릴 때 다시 건다)
        }
    }

    fun cancel(ctx: Context) {
        val app = ctx.applicationContext
        val am = app.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        runCatching {
            am.cancel(pi(app, ACTION_MIDNIGHT, 10))
            am.cancel(pi(app, ACTION_MIDNIGHT_WINDOW, 11))
            am.cancel(pi(app, ACTION_RETRY, 12))
        }
        prefs(app).edit().remove("armedFor").apply()
    }

    /**
     * 날짜가 바뀐 뒤 새 내용을 못 받았을 때(인터넷 없음): 15분 뒤에 한 번 더. 하루 최대 3번이고 그 뒤로는 그만둔다.
     * 폰을 깨우지 않는 알람이라, 폰이 잠들어 있으면 다음에 깨어날 때 울린다.
     */
    fun retryLater(ctx: Context) {
        val app = ctx.applicationContext
        val am = app.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        val p = prefs(app)
        val today = LocalDate.now().toString()
        val n = if (p.getString("retryDay", "") == today) p.getInt("retryN", 0) else 0
        if (n >= MAX_RETRY) return
        p.edit().putString("retryDay", today).putInt("retryN", n + 1).apply()
        runCatching { am.set(AlarmManager.RTC, System.currentTimeMillis() + RETRY_MS, pi(app, ACTION_RETRY, 12)) }
    }

    /** 자정 알람이 울린 시각을 적어 둔다 (앱 설정 화면에서 확인용으로 보여 준다) */
    fun markFired(ctx: Context) {
        prefs(ctx).edit().putLong("firedAt", System.currentTimeMillis()).apply()
    }

    /** 마지막으로 자정 알람이 울린 시각 (없으면 0) */
    fun firedAt(ctx: Context): Long = prefs(ctx).getLong("firedAt", 0)

    /** 다음 자정 알람이 걸려 있는 시각 (없으면 0) */
    fun armedFor(ctx: Context): Long = prefs(ctx).getLong("armedFor", 0)
}

/**
 * 위젯을 다시 그려야 하는 때를 받는다. 모두 새 권한 없이 받을 수 있는 것들이다.
 *  - 자정 알람(WidgetAlarm), 인터넷이 없었을 때의 재시도 알람
 *  - 앱이 새 버전으로 바뀐 직후 (알람은 업데이트 때 지워지므로 여기서 다시 건다)
 *  - 폰의 시각 · 시간대를 바꿨을 때 (자정이 달라지므로 다시 건다)
 * 재부팅 뒤에는 안드로이드가 위젯마다 "다시 그려라"를 보내므로 MainWidget.onUpdate에서 같은 일을 한다.
 */
class WidgetTick : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        when (intent.action) {
            WidgetAlarm.ACTION_MIDNIGHT, WidgetAlarm.ACTION_MIDNIGHT_WINDOW -> WidgetAlarm.markFired(ctx)
            WidgetAlarm.ACTION_RETRY, Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED -> Unit
            else -> return
        }
        WidgetUpdater.tick(ctx, goAsync())
    }
}
