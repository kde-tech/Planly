package dev.todoplanner.app

import android.content.BroadcastReceiver
import android.content.Context
import android.os.Handler
import android.os.Looper
import java.time.LocalDate
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

/**
 * 위젯 갱신의 한 곳: 서버에서 받아 오고(WidgetRepo) 모든 위젯을 새로 그린다.
 * 받아 오는 일은 한 번에 하나씩만 백그라운드에서 한다.
 */
object WidgetUpdater {
    private val worker = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())
    private var followUp: Runnable? = null

    /** 서버에서 새로 받고 위젯을 다시 그린다. done은 화면(메인) 스레드에서 불린다. */
    fun refresh(ctx: Context, done: ((WidgetRepo.Result) -> Unit)? = null) {
        val app = ctx.applicationContext
        worker.execute {
            val r = WidgetRepo.refresh(app)
            redraw(app)
            WidgetAlarm.arm(app)        // 자정 알람이 빠져 있으면 다시 걸린다
            if (done != null) main.post { done(r) }
        }
    }

    /**
     * 앱에서 내용이 바뀌었다는 신호: 즉시 받고, 35초 뒤에 한 번 더 받는다.
     * (서버가 위젯 응답을 최대 30초 동안 예전 내용으로 돌려줄 수 있어서, 그 경우를 따라잡기 위해)
     */
    fun onChanged(ctx: Context) {
        val app = ctx.applicationContext
        refresh(app)
        followUp?.let { main.removeCallbacks(it) }
        followUp = Runnable { refresh(app) }.also { main.postDelayed(it, 35_000) }
    }

    /**
     * 날짜가 바뀌었을 수 있는 때(자정 알람, 재부팅 뒤, 앱 업데이트 뒤, 폰 시각 변경)에 부른다.
     *  1) 받아 둔 내용으로 바로 다시 그린다 → 날짜가 오늘로 넘어간다
     *  2) 다음 자정 알람을 다시 건다
     *  3) 받아 둔 내용이 오늘 것이 아니면 서버에서 한 번 받아 다시 그린다 (오늘 것이면 받지 않는다)
     * pending은 방송 수신기의 goAsync() 값: 제한 시간 안에 반드시 끝낸다.
     */
    fun tick(ctx: Context, pending: BroadcastReceiver.PendingResult?, redrawFirst: Boolean = true) {
        val app = ctx.applicationContext
        val finished = AtomicBoolean(false)
        val finish = Runnable { if (finished.compareAndSet(false, true)) runCatching { pending?.finish() } }
        main.postDelayed(finish, 9000)
        if (redrawFirst) redraw(app)
        WidgetAlarm.arm(app)
        worker.execute {
            try {
                val stale = WidgetRepo.near(app)?.today != LocalDate.now().toString()
                if (stale && MainWidget.hasAny(app) && SecretStore.hasKey(app)) {
                    val r = WidgetRepo.refresh(app)
                    redraw(app)
                    if (r == WidgetRepo.Result.OFFLINE) WidgetAlarm.retryLater(app)
                }
            } catch (e: Throwable) {
                // 실패해도 이전 그림이 남는다
            } finally {
                main.post(finish)
            }
        }
    }

    /** 로그아웃: 키와 위젯 내용을 지우고 위젯을 빈 상태로 다시 그린다 */
    fun onLogout(ctx: Context) {
        val app = ctx.applicationContext
        followUp?.let { main.removeCallbacks(it) }
        worker.execute {
            SecretStore.clear(app)
            WidgetRepo.clear(app)
            redraw(app)
        }
    }

    /** 받아 둔 내용으로 모든 위젯(다섯 종류)을 다시 그린다 */
    fun redraw(ctx: Context) {
        MainWidget.redrawAll(ctx.applicationContext)
    }
}
