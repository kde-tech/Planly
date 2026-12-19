package dev.todoplanner.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.os.Build
import android.util.SizeF
import android.widget.RemoteViews
import dev.todoplanner.draw.Scene
import dev.todoplanner.draw.drawWidget
import java.text.SimpleDateFormat
import java.time.LocalDate
import java.time.LocalTime
import java.util.Date
import java.util.Locale
import kotlin.math.min
import kotlin.math.sqrt

/**
 * 위젯 하나를 지금 크기에 맞춰 그림(비트맵)으로 그려 홈 화면에 보낸다.
 * 크기를 바꾸면 홈 화면이 새 크기를 알려 주고, 그 크기로 다시 그려서 항상 꽉 채운다.
 */
object WidgetRender {
    private fun scene(ctx: Context, id: Int, kind: String, refreshing: Boolean): Scene {
        val st = WidgetRepo.status(ctx)
        val data = if (SecretStore.hasKey(ctx)) WidgetData.parse(WidgetRepo.month(ctx)?.json, WidgetRepo.near(ctx)?.json) else null
        val stamp = when {
            refreshing -> ctx.getString(R.string.widget_refreshing)
            data == null -> ""
            st.result == WidgetRepo.Result.OFFLINE -> ctx.getString(R.string.widget_offline)
            st.lastOk > 0 -> ctx.getString(R.string.widget_stamp, SimpleDateFormat("HH:mm", Locale.KOREA).format(Date(st.lastOk)))
            else -> ""
        }
        val (title, msg) = if (!SecretStore.hasKey(ctx)) R.string.widget_login_title to R.string.widget_login_msg
        else R.string.widget_empty_title to R.string.widget_empty_msg
        val night = (ctx.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
        val now = LocalTime.now()
        return Scene(
            kind = kind, data = data, today = LocalDate.now().toString(), nowMin = now.hour * 60 + now.minute,
            dark = night, stamp = stamp, title = ctx.getString(title), msg = ctx.getString(msg),
            corner = cornerDp(ctx), style = WidgetPrefs.style(ctx, id), inkDark = WidgetPrefs.inkDark(ctx, id)
        )
    }

    /** 위젯 모서리 둥글기(dp): 안드로이드 12 이상은 폰(One UI)이 정한 값을 따른다 */
    private fun cornerDp(ctx: Context): Float {
        val d = ctx.resources.displayMetrics.density
        if (Build.VERSION.SDK_INT >= 31) {
            val r = runCatching { ctx.resources.getDimension(android.R.dimen.system_app_widget_background_radius) / d }.getOrDefault(24f)
            return r.coerceIn(14f, 30f)
        }
        return 22f
    }

    /** 홈 화면이 알려 준 위젯 크기들 (dp). 세로 화면 · 가로 화면이 다를 수 있다 */
    private fun sizes(mgr: AppWidgetManager, id: Int): List<SizeF> {
        val o = mgr.getAppWidgetOptions(id)
        val out = ArrayList<SizeF>()
        if (Build.VERSION.SDK_INT >= 31) {
            @Suppress("DEPRECATION")
            o.getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)?.let { out.addAll(it) }
        }
        if (out.isEmpty()) {
            val minW = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH); val maxW = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH)
            val minH = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT); val maxH = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT)
            if (minW > 0 && maxH > 0) out.add(SizeF(minW.toFloat(), maxH.toFloat()))        // 세로 화면
            if (maxW > 0 && minH > 0) out.add(SizeF(maxW.toFloat(), minH.toFloat()))        // 가로 화면
        }
        val ok = out.filter { it.width >= 40f && it.height >= 40f }.distinctBy { "${it.width.toInt()}x${it.height.toInt()}" }.take(4)
        return ok.ifEmpty { listOf(SizeF(320f, 320f)) }
    }

    private fun bitmap(w: Float, h: Float, scale: Float, sc: Scene): Bitmap {
        val bmp = Bitmap.createBitmap((w * scale).toInt().coerceAtLeast(1), (h * scale).toInt().coerceAtLeast(1), Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        c.scale(bmp.width / w, bmp.height / h)
        drawWidget(AndroidGfx(c), w, h, sc)
        return bmp
    }

    private fun views(ctx: Context, id: Int, bmp: Bitmap): RemoteViews {
        val rv = RemoteViews(ctx.packageName, R.layout.widget_main)
        rv.setImageViewBitmap(R.id.img, bmp)
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        // 위젯을 누르면 앱 열기
        val open = Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        rv.setOnClickPendingIntent(R.id.img, PendingIntent.getActivity(ctx, 0, open, flags))
        // 오른쪽 아래 구석(48dp)을 누르면 새로 고침 (다섯 종류 모두 MainWidget이 받아 한꺼번에 갱신한다)
        val refresh = Intent(ctx, MainWidget::class.java).setAction(MainWidget.ACTION_REFRESH)
        rv.setOnClickPendingIntent(R.id.refresh, PendingIntent.getBroadcast(ctx, 1, refresh, flags))
        return rv
    }

    fun update(ctx: Context, mgr: AppWidgetManager, id: Int, refreshing: Boolean = false) {
        val app = ctx.applicationContext
        try {
            val sc = scene(app, id, MainWidget.kindOf(mgr, id), refreshing)
            val list = sizes(mgr, id)
            // 홈 화면으로 보내는 그림 전체 크기에는 한도가 있다(화면 픽셀의 1.5배). 그 절반 안에서 가장 선명하게 그린다
            val dm = app.resources.displayMetrics
            val budget = dm.widthPixels.toFloat() * dm.heightPixels * 1.5f * 0.5f
            val area = list.sumOf { (it.width * it.height).toDouble() }.toFloat()
            val scale = min(dm.density, sqrt(budget / area)).coerceAtLeast(1f)
            val rv = if (list.size == 1) views(app, id, bitmap(list[0].width, list[0].height, scale, sc))
            else if (Build.VERSION.SDK_INT >= 31) RemoteViews(list.associateWith { views(app, id, bitmap(it.width, it.height, scale, sc)) })
            else RemoteViews(views(app, id, bitmap(list[1].width, list[1].height, scale, sc)), views(app, id, bitmap(list[0].width, list[0].height, scale, sc)))
            mgr.updateAppWidget(id, rv)
        } catch (e: Throwable) {
            // 그리다 실패해도 앱이 죽지 않게: 이전 그림이 그대로 남는다
        }
    }
}
