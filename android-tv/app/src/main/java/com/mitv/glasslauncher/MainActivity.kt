package com.mitv.glasslauncher

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.SurfaceTexture
import android.graphics.drawable.Drawable
import android.media.MediaPlayer
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.util.Base64
import android.view.Gravity
import android.view.Surface
import android.view.TextureView
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.TextView
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.InputStream

class MainActivity : Activity(), TextureView.SurfaceTextureListener {

    private var textureView: TextureView? = null
    private var webView: WebView? = null
    private var mediaPlayer: MediaPlayer? = null
    private var surface: Surface? = null

    private var bgVideoWidth = 1440
    private var bgVideoHeight = 1080
    private var videoMuted = true
    private var videoPaused = false
    private var videoVolume = 0.7f
    private var videoFit = "cover"
    private var videoSpeed = 1.0f

    private val appHost = "launcher.local"

    @SuppressLint("SetJavaScriptEnabled")
    @Suppress("DEPRECATION")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        try {
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            hideSystemUi()

            val root = FrameLayout(this).apply {
                setBackgroundColor(Color.BLACK)
            }

            // Layer 1: Hardware-accelerated looping video background
            val tv = TextureView(this).apply {
                surfaceTextureListener = this@MainActivity
            }
            textureView = tv
            root.addView(
                tv,
                FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
                )
            )

            // Layer 2: Crystal-clear transparent WebView served over virtual HTTPS (fixes ES module CORS on TV WebView)
            val wv = WebView(this).apply {
                setBackgroundColor(Color.TRANSPARENT)
                setLayerType(View.LAYER_TYPE_HARDWARE, null)
                isFocusable = true
                isFocusableInTouchMode = true
                overScrollMode = View.OVER_SCROLL_NEVER
                isVerticalScrollBarEnabled = false
                isHorizontalScrollBarEnabled = false

                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    databaseEnabled = true
                    allowFileAccess = true
                    allowContentAccess = true
                    mediaPlaybackRequiresUserGesture = false
                    cacheMode = WebSettings.LOAD_DEFAULT
                    useWideViewPort = true
                    loadWithOverviewMode = true
                }

                webChromeClient = WebChromeClient()
                webViewClient = object : WebViewClient() {
                    override fun shouldInterceptRequest(
                        view: WebView?,
                        request: WebResourceRequest?
                    ): WebResourceResponse? {
                        val url = request?.url ?: return null
                        if (url.host == appHost) {
                            return serveLocalAsset(url.path ?: "/")
                        }
                        return super.shouldInterceptRequest(view, request)
                    }

                    @Suppress("DEPRECATION")
                    override fun shouldInterceptRequest(
                        view: WebView?,
                        url: String?
                    ): WebResourceResponse? {
                        if (url != null && url.startsWith("https://$appHost")) {
                            val path = url.removePrefix("https://$appHost").substringBefore("?").substringBefore("#")
                            return serveLocalAsset(path)
                        }
                        return super.shouldInterceptRequest(view, url)
                    }
                }

                addJavascriptInterface(TvBridge(), "AndroidTV")
                loadUrl("https://$appHost/index.html")
            }
            webView = wv

            root.addView(
                wv,
                FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
                )
            )

            setContentView(root)
            wv.requestFocus()
        } catch (t: Throwable) {
            showFallbackError(t)
        }
    }

    private fun showFallbackError(t: Throwable) {
        val text = TextView(this).apply {
            setBackgroundColor(Color.BLACK)
            setTextColor(Color.WHITE)
            textSize = 18f
            gravity = Gravity.CENTER
            setPadding(48, 48, 48, 48)
            this.text = "do i wana know? encountered a startup error:\n\n${t.javaClass.simpleName}: ${t.message}"
        }
        setContentView(text)
    }

    private fun serveLocalAsset(rawPath: String): WebResourceResponse? {
        val cleanPath = if (rawPath.isBlank() || rawPath == "/") "index.html" else rawPath.trimStart('/')
        val assetPath = "www/$cleanPath"
        return try {
            val stream: InputStream = assets.open(assetPath)
            val mime = guessMimeType(cleanPath)
            val headers = mapOf("Access-Control-Allow-Origin" to "*")
            WebResourceResponse(mime, "UTF-8", 200, "OK", headers, stream)
        } catch (_: Exception) {
            null
        }
    }

    private fun guessMimeType(path: String): String {
        val lower = path.lowercase()
        return when {
            lower.endsWith(".html") -> "text/html"
            lower.endsWith(".js") || lower.endsWith(".mjs") -> "application/javascript"
            lower.endsWith(".css") -> "text/css"
            lower.endsWith(".json") -> "application/json"
            lower.endsWith(".svg") -> "image/svg+xml"
            lower.endsWith(".png") -> "image/png"
            lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg"
            lower.endsWith(".webp") -> "image/webp"
            lower.endsWith(".woff2") -> "font/woff2"
            lower.endsWith(".mp4") -> "video/mp4"
            else -> "application/octet-stream"
        }
    }

    @Suppress("DEPRECATION")
    private fun hideSystemUi() {
        try {
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            )
        } catch (_: Throwable) {
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemUi()
    }

    override fun onResume() {
        super.onResume()
        hideSystemUi()
        try {
            webView?.onResume()
        } catch (_: Throwable) {
        }
        if (!videoPaused) {
            try {
                mediaPlayer?.start()
            } catch (_: Throwable) {
            }
        }
    }

    override fun onPause() {
        super.onPause()
        try {
            webView?.onPause()
        } catch (_: Throwable) {
        }
        try {
            if (mediaPlayer?.isPlaying == true) {
                mediaPlayer?.pause()
            }
        } catch (_: Throwable) {
        }
    }

    override fun onDestroy() {
        releasePlayer()
        try {
            webView?.destroy()
        } catch (_: Throwable) {
        }
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        try {
            webView?.evaluateJavascript(
                "window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));",
                null
            )
        } catch (_: Throwable) {
        }
    }

    override fun onSurfaceTextureAvailable(st: SurfaceTexture, width: Int, height: Int) {
        try {
            surface?.release()
            val s = Surface(st)
            surface = s
            initPlayer(s)
        } catch (_: Throwable) {
        }
    }

    override fun onSurfaceTextureSizeChanged(st: SurfaceTexture, width: Int, height: Int) {
        applyVideoMatrix()
    }

    override fun onSurfaceTextureDestroyed(st: SurfaceTexture): Boolean {
        releasePlayer()
        try {
            surface?.release()
        } catch (_: Throwable) {
        }
        surface = null
        return true
    }

    override fun onSurfaceTextureUpdated(st: SurfaceTexture) {
        // No-op
    }

    private fun initPlayer(targetSurface: Surface) {
        releasePlayer()
        try {
            val afd = resources.openRawResourceFd(R.raw.bg_video) ?: return
            val player = MediaPlayer()
            try {
                player.setSurface(targetSurface)
                player.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                afd.close()
                player.isLooping = true
                player.setOnVideoSizeChangedListener { _, w, h ->
                    if (w > 0 && h > 0) {
                        this@MainActivity.bgVideoWidth = w
                        this@MainActivity.bgVideoHeight = h
                        applyVideoMatrix()
                    }
                }
                player.setOnPreparedListener { mp ->
                    applyVolume(mp)
                    applyVideoMatrix()
                    if (!videoPaused) {
                        try {
                            mp.start()
                            if (videoSpeed != 1.0f) {
                                applySpeed(mp)
                            }
                        } catch (_: Throwable) {
                        }
                    }
                }
                player.setOnErrorListener { _, _, _ -> true }
                player.prepareAsync()
                mediaPlayer = player
            } catch (_: Throwable) {
                try {
                    afd.close()
                } catch (_: Throwable) {
                }
                try {
                    player.release()
                } catch (_: Throwable) {
                }
            }
        } catch (_: Throwable) {
        }
    }

    private fun releasePlayer() {
        try {
            mediaPlayer?.stop()
        } catch (_: Throwable) {
        }
        try {
            mediaPlayer?.release()
        } catch (_: Throwable) {
        }
        mediaPlayer = null
    }

    private fun applyVolume(mp: MediaPlayer?) {
        mp ?: return
        val level = if (videoMuted) 0f else videoVolume.coerceIn(0f, 1f)
        try {
            mp.setVolume(level, level)
        } catch (_: Throwable) {
        }
    }

    private fun applySpeed(mp: MediaPlayer?) {
        mp ?: return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val params = mp.playbackParams
                params.setSpeed(videoSpeed.coerceIn(0.5f, 2.0f))
                mp.playbackParams = params
                if (videoPaused) mp.pause()
            } catch (_: Throwable) {
            }
        }
    }

    private fun applyVideoMatrix() {
        val tv = textureView ?: return
        val viewW = tv.width.toFloat()
        val viewH = tv.height.toFloat()
        if (viewW <= 0f || viewH <= 0f || bgVideoWidth <= 0 || bgVideoHeight <= 0) return

        val ratioView = viewW / viewH
        val ratioVideo = bgVideoWidth.toFloat() / bgVideoHeight.toFloat()

        val scaleX: Float
        val scaleY: Float

        if (videoFit == "contain") {
            if (ratioVideo > ratioView) {
                scaleX = 1f
                scaleY = ratioView / ratioVideo
            } else {
                scaleX = ratioVideo / ratioView
                scaleY = 1f
            }
        } else {
            if (ratioVideo > ratioView) {
                scaleX = ratioVideo / ratioView
                scaleY = 1f
            } else {
                scaleX = 1f
                scaleY = ratioView / ratioVideo
            }
        }

        try {
            val matrix = Matrix()
            matrix.setScale(scaleX, scaleY, viewW / 2f, viewH / 2f)
            tv.setTransform(matrix)
        } catch (_: Throwable) {
        }
    }

    private fun drawableToBase64(drawable: Drawable): String {
        var bitmap: Bitmap? = null
        return try {
            val size = 64
            val b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
            bitmap = b
            val canvas = Canvas(b)
            drawable.setBounds(0, 0, size, size)
            drawable.draw(canvas)
            val stream = ByteArrayOutputStream()
            b.compress(Bitmap.CompressFormat.PNG, 85, stream)
            val encoded = Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)
            "data:image/png;base64,$encoded"
        } catch (_: Throwable) {
            ""
        } finally {
            try {
                bitmap?.recycle()
            } catch (_: Throwable) {
            }
        }
    }

    inner class TvBridge {

        @JavascriptInterface
        fun isNativeAndroidTV(): Boolean = true

        @JavascriptInterface
        fun getInstalledApps(): String {
            return try {
                val pm = packageManager
                val seen = HashSet<String>()
                val items = mutableListOf<Triple<String, String, String>>()

                val intents = listOf(
                    Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER),
                    Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
                )

                for (intent in intents) {
                    val resolved = try {
                        pm.queryIntentActivities(intent, 0)
                    } catch (_: Throwable) {
                        emptyList()
                    }
                    for (info in resolved) {
                        val pkg = info.activityInfo?.packageName ?: continue
                        if (pkg == packageName || seen.contains(pkg)) continue
                        seen.add(pkg)

                        val label = try {
                            info.loadLabel(pm)?.toString()?.trim().takeUnless { it.isNullOrEmpty() } ?: pkg
                        } catch (_: Throwable) {
                            pkg
                        }
                        val icon = try {
                            drawableToBase64(info.loadIcon(pm))
                        } catch (_: Throwable) {
                            ""
                        }
                        items.add(Triple(label, pkg, icon))
                    }
                }

                items.sortBy { it.first.lowercase() }

                val array = JSONArray()
                for ((name, pkg, icon) in items) {
                    val obj = JSONObject()
                    obj.put("name", name)
                    obj.put("packageName", pkg)
                    obj.put("iconBase64", icon)
                    array.put(obj)
                }
                array.toString()
            } catch (_: Throwable) {
                "[]"
            }
        }

        @JavascriptInterface
        fun launchApp(targetPackage: String): Boolean {
            return try {
                val pm: PackageManager = packageManager
                val intent = pm.getLeanbackLaunchIntentForPackage(targetPackage)
                    ?: pm.getLaunchIntentForPackage(targetPackage)
                    ?: return false
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(intent)
                true
            } catch (_: Throwable) {
                false
            }
        }

        @JavascriptInterface
        fun openTvSettings() {
            runOnUiThread {
                try {
                    startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                } catch (_: Throwable) {
                }
            }
        }

        @JavascriptInterface
        fun setVideoMuted(muted: Boolean) {
            runOnUiThread {
                videoMuted = muted
                applyVolume(mediaPlayer)
            }
        }

        @JavascriptInterface
        fun setVideoVolume(volume: Float) {
            runOnUiThread {
                videoVolume = volume
                applyVolume(mediaPlayer)
            }
        }

        @JavascriptInterface
        fun setVideoPaused(paused: Boolean) {
            runOnUiThread {
                videoPaused = paused
                try {
                    if (paused) {
                        if (mediaPlayer?.isPlaying == true) mediaPlayer?.pause()
                    } else {
                        mediaPlayer?.start()
                    }
                } catch (_: Throwable) {
                }
            }
        }

        @JavascriptInterface
        fun setVideoFit(fit: String) {
            runOnUiThread {
                videoFit = fit
                applyVideoMatrix()
            }
        }

        @JavascriptInterface
        fun setVideoSpeed(rate: Float) {
            runOnUiThread {
                videoSpeed = rate
                applySpeed(mediaPlayer)
            }
        }
    }
}
