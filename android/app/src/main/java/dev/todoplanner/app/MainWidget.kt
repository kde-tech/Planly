package dev.todoplanner.app

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import java.util.concurrent.atomic.AtomicBoolean

/**
 * 홈 화면 위젯 다섯 종류의 공통 동작. 종류마다 아래의 작은 클래스가 하나씩 있고(위젯 목록에 따로 보인다),
 * 무엇을 그릴지는 WidgetRender가 위젯의 종류(kindOf)를 보고 정한다.
 * MainWidget 자신은 통합(main) 위젯: 이번 달 달력 · 오늘의 TASKS · TIME TABLE
 */
open class MainWidget : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) {
        ids.forEach { WidgetRender.update(ctx, mgr, it) }
    }

    /** 위젯 크기를 바꿨을 때: 새 크기에 맞게 다시 그린다 */
    override fun onAppWidgetOptionsChanged(ctx: Context, mgr: AppWidgetManager, id: Int, newOptions: Bundle) {
        WidgetRender.update(ctx, mgr, id)
    }

    override fun onDeleted(ctx: Context, ids: IntArray) {
        ids.forEach { WidgetPrefs.remove(ctx, it) }
        WidgetAlarm.arm(ctx)        // 마지막 위젯까지 지웠으면 자정 알람도 지운다
    }

    override fun onReceive(ctx: Context, intent: Intent) {
        if (intent.action != ACTION_REFRESH) {
            super.onReceive(ctx, intent)
            // 재부팅 뒤 · 앱 업데이트 뒤 · 위젯을 올렸을 때 안드로이드가 "다시 그려라"를 보낸다:
            // 그림은 onUpdate가 이미 그렸고, 여기서 자정 알람을 다시 걸고 받아 둔 내용이 어제 것이면 한 번 받아 온다
            if (intent.action == AppWidgetManager.ACTION_APPWIDGET_UPDATE) WidgetUpdater.tick(ctx, goAsync(), redrawFirst = false)
            return
        }
        // 새로 고침 버튼: "갱신 중…"을 먼저 보여 주고, 서버에서 받아 온 뒤 다시 그린다 (어느 위젯에서 눌러도 다섯 종류 모두)
        val app = ctx.applicationContext
        redrawAll(app, refreshing = true)
        val pending = goAsync()
        val finished = AtomicBoolean(false)
        val finish = { if (finished.compareAndSet(false, true)) pending.finish() }
        Handler(Looper.getMainLooper()).postDelayed(finish, 9000)       // 방송 수신 제한 시간 안에 반드시 끝낸다
        WidgetUpdater.refresh(app) { finish() }
    }

    companion object {
        const val ACTION_REFRESH = "dev.todoplanner.app.widget.REFRESH"

        /** 위젯 클래스 → 그림 종류 (draw 모듈의 Scene.kind) */
        private val KINDS: List<Pair<Class<out MainWidget>, String>> = listOf(
            MainWidget::class.java to "main", DayWidget::class.java to "day", WeekWidget::class.java to "week",
            MonthWidget::class.java to "month", DdayWidget::class.java to "dday"
        )

        /** 홈 화면에 올라간 위젯 하나의 종류. 알 수 없으면 통합 */
        fun kindOf(mgr: AppWidgetManager, id: Int): String {
            val name = runCatching { mgr.getAppWidgetInfo(id)?.provider?.className }.getOrNull()
            return KINDS.firstOrNull { it.first.name == name }?.second ?: "main"
        }

        /** 홈 화면에 위젯이 하나라도 올라가 있는지 */
        fun hasAny(ctx: Context): Boolean {
            val mgr = AppWidgetManager.getInstance(ctx) ?: return false
            return KINDS.any { mgr.getAppWidgetIds(ComponentName(ctx, it.first)).isNotEmpty() }
        }

        /** 받아 둔 내용으로 홈 화면의 위젯(다섯 종류 모두)을 다시 그린다 */
        fun redrawAll(ctx: Context, refreshing: Boolean = false) {
            val mgr = AppWidgetManager.getInstance(ctx) ?: return
            for ((cls, _) in KINDS)
                mgr.getAppWidgetIds(ComponentName(ctx, cls)).forEach { WidgetRender.update(ctx, mgr, it, refreshing) }
        }
    }
}

/** 하루(day): 오늘 날짜 · TASKS · TIME TABLE */
class DayWidget : MainWidget()

/** 주간(week): 오늘부터 8일 */
class WeekWidget : MainWidget()

/** 달력(month): 이번 달 달력 */
class MonthWidget : MainWidget()

/** 디데이(dday): 가까운 순서의 D-day */
class DdayWidget : MainWidget()
