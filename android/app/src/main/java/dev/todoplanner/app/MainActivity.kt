package dev.todoplanner.app

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.content.ContextCompat
import androidx.core.graphics.ColorUtils
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature

/**
 * to do planner 본체: https://todoplanner.pages.dev 를 주소창 없이 전체 화면 WebView로 보여 준다.
 */
class MainActivity : ComponentActivity() {

    companion object {
        const val HOST = "todoplanner.pages.dev"
        const val HOME = "https://$HOST/"

        /** 열려 있는 시트(아래에서 올라오는 창)가 있으면 웹 앱의 Escape 처리로 닫고 1을 돌려준다 */
        private const val CLOSE_SHEET_JS =
            "(function(){if(!document.querySelector('.sheet'))return 0;" +
                "document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return 1;})()"

        /** 웹 앱이 테마에 맞춰 바꾸는 theme-color(실제 바탕색)를 읽는다 */
        private const val THEME_COLOR_JS =
            "(function(){var m=document.querySelector('meta[name=\"theme-color\"]:not([media])');" +
                "return m?m.getAttribute('content'):'';})()"
    }

    private lateinit var root: FrameLayout
    private lateinit var web: WebView
    private lateinit var offline: View
    private val ui = Handler(Looper.getMainLooper())
    private var mainFrameError = false
    private var barColor = 0
    private var resumed = false

    /** 상태 바 뒤 색을 웹 앱 테마와 맞추려고, 화면에 있는 동안 1초마다 theme-color를 확인 */
    private val colorPoll = object : Runnable {
        override fun run() {
            readThemeColor()
            if (resumed) ui.postDelayed(this, 1000)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        barColor = ContextCompat.getColor(this, R.color.bar)
        root = FrameLayout(this)
        web = WebView(this)
        offline = buildOfflineView()
        root.addView(web, FrameLayout.LayoutParams(MATCH, MATCH))
        root.addView(offline, FrameLayout.LayoutParams(MATCH, MATCH))
        setContentView(root)
        applyBarColor(barColor)

        // 상태 바·내비게이션 바·카메라 구멍·키보드만큼 안쪽으로 줄여서 화면이 가려지지 않게 한다.
        // 키보드가 올라오면 WebView 높이가 줄고, 웹 앱은 줄어든 화면에 맞춰 다시 배치된다.
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            v.setPadding(bars.left, bars.top, bars.right, maxOf(bars.bottom, ime.bottom))
            WindowInsetsCompat.CONSUMED
        }

        setupWebView()

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() = onBack(this)
        })

        val restored = savedInstanceState?.let { web.restoreState(it) } != null
        if (!restored) web.loadUrl(HOME)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        with(web.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true            // localStorage: 접근 코드와 데이터 저장
            cacheMode = WebSettings.LOAD_DEFAULT
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            setSupportMultipleWindows(false)    // 새 창 대신 같은 화면에서 (주소 검사를 거침)
            setGeolocationEnabled(false)
            mediaPlaybackRequiresUserGesture = true
            textZoom = 100                       // 시스템 글꼴 크기에 레이아웃이 깨지지 않게 (아이폰 앱과 같은 크기)
            userAgentString = "$userAgentString TodoPlannerAndroid/${BuildConfig.VERSION_NAME}"
        }
        // 웹 앱이 직접 다크 테마를 그리므로 WebView가 색을 억지로 뒤집지 않게
        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
            WebSettingsCompat.setAlgorithmicDarkeningAllowed(web.settings, false)
        }
        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false)
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        web.setBackgroundColor(barColor)
        web.overScrollMode = View.OVER_SCROLL_NEVER

        // 웹 앱 ↔ 앱 연결 통로 (todoplanner.pages.dev 페이지에만 보인다). 페이지를 불러오기 전에 달아야 한다.
        AppBridge.install(this, web)

        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                if (isAllowed(uri)) return false
                // todoplanner.pages.dev 밖으로 가는 이동은 앱 안에서 열지 않고 기본 브라우저로 넘긴다
                if (request.isForMainFrame) openExternal(uri)
                return true
            }

            override fun onPageStarted(view: WebView, url: String?, favicon: android.graphics.Bitmap?) {
                mainFrameError = false
            }

            override fun onPageFinished(view: WebView, url: String?) {
                offline.visibility = if (mainFrameError) View.VISIBLE else View.GONE
                readThemeColor()
            }

            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                // 서비스 워커 캐시도 없이 첫 화면을 못 불러왔을 때만 (처음 실행 + 오프라인)
                if (request.isForMainFrame) mainFrameError = true
            }

            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                // WebView 내부가 죽으면 앱 전체가 꺼지지 않도록 화면을 새로 만든다
                root.removeView(web)
                web.destroy()
                recreate()
                return true
            }
        }
    }

    private fun isAllowed(uri: Uri): Boolean =
        uri.scheme.equals("https", ignoreCase = true) && uri.host.equals(HOST, ignoreCase = true)

    private fun openExternal(uri: Uri) {
        val scheme = uri.scheme?.lowercase() ?: return
        if (scheme !in setOf("http", "https", "mailto", "tel", "sms")) return   // intent: 등 위험한 주소는 무시
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE))
        } catch (e: ActivityNotFoundException) {
            Toast.makeText(this, R.string.no_browser, Toast.LENGTH_SHORT).show()
        }
    }

    /** 뒤로 가기: ① 열린 시트 닫기 → ② 앱 안 이전 페이지 → ③ 앱 닫기 */
    private fun onBack(cb: OnBackPressedCallback) {
        if (offline.visibility == View.VISIBLE) { exitApp(cb); return }
        web.evaluateJavascript(CLOSE_SHEET_JS) { r ->
            when {
                r == "1" -> Unit
                web.canGoBack() -> web.goBack()
                else -> exitApp(cb)
            }
        }
    }

    private fun exitApp(cb: OnBackPressedCallback) {
        cb.isEnabled = false
        onBackPressedDispatcher.onBackPressed()
        cb.isEnabled = true
    }

    private fun readThemeColor() {
        if (mainFrameError) return
        web.evaluateJavascript(THEME_COLOR_JS) { raw ->
            parseCssColor(raw?.trim('"'))?.let { if (it != barColor) applyBarColor(it) }
        }
    }

    /** 상태 바·내비게이션 바 뒤 색과 아이콘(밝은/어두운) 색을 바꾼다 */
    private fun applyBarColor(color: Int) {
        barColor = color
        root.setBackgroundColor(color)
        val light = ColorUtils.calculateLuminance(color) > 0.5
        WindowCompat.getInsetsController(window, root).apply {
            isAppearanceLightStatusBars = light
            isAppearanceLightNavigationBars = light
        }
    }

    /** "rgb(1, 2, 3)", "rgba(...)", "#RRGGBB" 형태를 색으로 */
    private fun parseCssColor(s: String?): Int? {
        if (s.isNullOrBlank()) return null
        return try {
            if (s.startsWith("#")) Color.parseColor(s)
            else {
                val n = Regex("[\\d.]+").findAll(s).map { it.value.toFloat() }.toList()
                if (n.size < 3) null
                else if (n.size >= 4 && n[3] < 0.5f) null       // 투명한 값은 무시
                else Color.rgb(n[0].toInt(), n[1].toInt(), n[2].toInt())
            }
        } catch (e: Exception) { null }
    }

    private fun buildOfflineView(): View {
        val dp = { v: Int -> TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt() }
        val text = ContextCompat.getColor(this, R.color.text)
        val text2 = ContextCompat.getColor(this, R.color.text2)
        return LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(32), dp(32), dp(32), dp(32))
            setBackgroundColor(ContextCompat.getColor(this@MainActivity, R.color.bar))
            visibility = View.GONE
            isClickable = true
            addView(TextView(context).apply {
                setText(R.string.offline_title); setTextColor(text); textSize = 19f
                typeface = Typeface.DEFAULT_BOLD; gravity = Gravity.CENTER
            })
            addView(TextView(context).apply {
                setText(R.string.offline_body); setTextColor(text2); textSize = 14f
                gravity = Gravity.CENTER; setPadding(0, dp(10), 0, dp(22))
            })
            addView(Button(context).apply {
                setText(R.string.offline_retry)
                setOnClickListener { web.loadUrl(web.url?.takeIf { isAllowed(Uri.parse(it)) } ?: HOME) }
            }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT))
        }
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
        resumed = true
        ui.removeCallbacks(colorPoll)
        ui.post(colorPoll)
    }

    override fun onPause() {
        resumed = false
        ui.removeCallbacks(colorPoll)
        web.onPause()
        CookieManager.getInstance().flush()     // 쿠키를 바로 디스크에 (앱을 꺼도 유지)
        super.onPause()
    }

    /** 앱이 화면에서 벗어날 때(홈으로 나가거나 다른 앱으로 갈 때) 위젯을 한 번 갱신한다 */
    override fun onStop() {
        super.onStop()
        if (!isChangingConfigurations) WidgetUpdater.refresh(this)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    override fun onDestroy() {
        ui.removeCallbacksAndMessages(null)
        if (web.parent != null) {
            root.removeView(web)
            web.destroy()
        }
        super.onDestroy()
    }
}

private const val MATCH = ViewGroup.LayoutParams.MATCH_PARENT
