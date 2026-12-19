package dev.todoplanner.app

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.webkit.WebView
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONObject

/**
 * 웹 앱 ↔ 안드로이드 앱 연결 통로.
 * 웹 페이지에 window.PlannerAndroid 객체를 넣어 주는데, WebView가 https://todoplanner.pages.dev 에서
 * 불러온 페이지에만 넣는다(다른 주소의 페이지나 프레임에는 객체 자체가 없다).
 * 웹 앱이 PlannerAndroid.postMessage('{"type":...}') 로 보내는 것:
 *   key      위젯 키 전달 → 암호화해서 보관하고 위젯 갱신
 *   changed  서버 동기화가 끝나 내용이 바뀜 → 위젯 즉시 갱신
 *   logout   로그아웃 → 위젯 키와 위젯 내용 삭제
 *   settings 앱 설정 화면 열기
 */
object AppBridge {
    private const val NAME = "PlannerAndroid"
    private const val ORIGIN = "https://${MainActivity.HOST}"

    fun install(activity: Activity, web: WebView): Boolean {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return false
        WebViewCompat.addWebMessageListener(web, NAME, setOf(ORIGIN)) { _, message, sourceOrigin, isMainFrame, _ ->
            // WebView가 이미 주소를 걸러 주지만 한 번 더 확인한다
            if (isMainFrame && isOurOrigin(sourceOrigin)) handle(activity, message.data)
        }
        return true
    }

    private fun isOurOrigin(o: Uri): Boolean =
        o.scheme.equals("https", ignoreCase = true) && o.host.equals(MainActivity.HOST, ignoreCase = true) &&
            (o.port == -1 || o.port == 443)

    private fun handle(activity: Activity, data: String?) {
        if (data == null || data.length > 2048) return
        val msg = try { JSONObject(data) } catch (e: Exception) { return }
        val ctx = activity.applicationContext
        when (msg.optString("type")) {
            "key" -> {
                val key = msg.optString("key")
                if (!SecretStore.isValidKey(key)) return
                SecretStore.setKey(ctx, key)
                WidgetUpdater.refresh(ctx)
            }
            "changed" -> WidgetUpdater.onChanged(ctx)
            "logout" -> WidgetUpdater.onLogout(ctx)
            "settings" -> activity.startActivity(Intent(activity, SettingsActivity::class.java))
        }
    }
}
