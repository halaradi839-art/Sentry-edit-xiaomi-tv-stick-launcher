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
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.util.Base64
import android.view.Surface
import android.view.TextureView
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

class MainActivity : Activity(), TextureView.SurfaceTextureListener {

    private lateinit var textureView: TextureView
    private lateinit var webView: WebView
    private var mediaPlayer: MediaPlayer? = null
    private var surface: Surface? = null

    private var videoWidth = 1920
    private var videoHeight = 1080
    private var videoMuted = true
    private var videoPaused = false
    private var videoVolume = 0.7f
    private var videoFit = "cover"
    private var videoSpeed = 1.0f

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        hideSystemUi()

        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
        }

        // Layer 1: Hardware-accelerated looping 1080p background video
        textureView = TextureView(this).apply {
            surfaceTextureListener = this@MainActivity
        }
        root.addView(
            textureView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )

        // Layer 2: Crystal-clear transparent WebView showing the launcher menu & real TV apps
        webView = WebView(this).apply {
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
                @Suppress("DEPRECATION")
                allowFileAccessFromFileURLs = true
                @Suppress("DEPRECATION")
                allowUniversalAccessFromFileURLs = true
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_DEFAULT
                useWideViewPort = true
                loadWithOverviewMode = true
            }

            webChromeClient = WebChromeClient()
            webViewClient = WebViewClient()
            addJavascriptInterface(TvBridge(), "AndroidTV")
            loadUrl("file:///android_asset/www/index.html")
        }

        root.addView(
            webView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )

        setContentView(root)
        webView.requestFocus()
    }

    private fun hideSystemUi() {
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                or View.SYSTEM_UI_FLAG_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        )
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemUi()
    }

    override fun onResume() {
        super.onResume()
        hideSystemUi()
        webView.onResume()
        if (!videoPaused) {
            try {
                mediaPlayer?.start()
            } catch (_: IllegalStateException) {
            }
        }
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
        try {
            if (mediaPlayer?.isPlaying == true) {
                mediaPlayer?.pause()
            }
        } catch (_: IllegalStateException) {
        }
    }

    override fun onDestroy() {
        releasePlayer()
        webView.destroy()
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        // Send Escape to the web launcher so modals close and Back returns to Home cleanly
        webView.evaluateJavascript(
            "window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));",
            null
        )
    }

    override fun onSurfaceTextureAvailable(st: SurfaceTexture, width: Int, height: Int) {
        surface?.release()
        surface = Surface(st)
        initPlayer(surface!!)
    }

    override fun onSurfaceTextureSizeChanged(st: SurfaceTexture, width: Int, height: Int) {
        applyVideoMatrix()
    }

    override fun onSurfaceTextureDestroyed(st: SurfaceTexture): Boolean {
        releasePlayer()
        surface?.release()
        surface = null
        return true
    }

    override fun onSurfaceTextureUpdated(st: SurfaceTexture) {
        // No-op
    }

    private fun initPlayer(targetSurface: Surface) {
        releasePlayer()
        try {
            val uri = Uri.parse("android.resource://$packageName/${R.raw.bg_video}")
            val player = MediaPlayer().apply {
                setSurface(targetSurface)
                setDataSource(this@MainActivity, uri)
                isLooping = true
                setOnVideoSizeChangedListener { _, w, h ->
                    if (w > 0 && h > 0) {
                        videoWidth = w
                        videoHeight = h
                        applyVideoMatrix()
                    }
                }
                setOnPreparedListener { mp ->
                    applyVolumeAndSpeed(mp)
                    applyVideoMatrix()
                    if (!videoPaused) {
                        mp.start()
                    }
                }
                prepareAsync()
            }
            mediaPlayer = player
        } catch (_: Exception) {
            // Keep UI usable even if video fails on an unusual device decoder
        }
    }

    private fun releasePlayer() {
        try {
            mediaPlayer?.stop()
        } catch (_: Exception) {
        }
        try {
            mediaPlayer?.release()
        } catch (_: Exception) {
        }
        mediaPlayer = null
    }

    private fun applyVolumeAndSpeed(mp: MediaPlayer?) {
        mp ?: return
        val level = if (videoMuted) 0f else videoVolume.coerceIn(0f, 1f)
        try {
            mp.setVolume(level, level)
        } catch (_: Exception) {
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val params = mp.playbackParams
                params.speed = videoSpeed.coerceIn(0.5f, 2.0f)
                mp.playbackParams = params
                if (videoPaused) mp.pause()
            } catch (_: Exception) {
            }
        }
    }

    private fun applyVideoMatrix() {
        val viewW = textureView.width.toFloat()
        val viewH = textureView.height.toFloat()
        if (viewW <= 0f || viewH <= 0f || videoWidth <= 0 || videoHeight <= 0) return

        val ratioView = viewW / viewH
        val ratioVideo = videoWidth.toFloat() / videoHeight.toFloat()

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
            // Cover: fill entire TV screen cleanly without black bars
            if (ratioVideo > ratioView) {
                scaleX = ratioVideo / ratioView
                scaleY = 1f
            } else {
                scaleX = 1f
                scaleY = ratioView / ratioVideo
            }
        }

        val matrix = Matrix()
        matrix.setScale(scaleX, scaleY, viewW / 2f, viewH / 2f)
        textureView.setTransform(matrix)
    }

    private fun drawableToBase64(drawable: Drawable): String {
        return try {
            val size = 96
            val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bitmap)
            drawable.setBounds(0, 0, size, size)
            drawable.draw(canvas)
            val stream = ByteArrayOutputStream()
            bitmap.compress(Bitmap.CompressFormat.PNG, 90, stream)
            bitmap.recycle()
            val encoded = Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)
            "data:image/png;base64,$encoded"
        } catch (_: Exception) {
            ""
        }
    }

    inner class TvBridge {

        @JavascriptInterface
        fun isNativeAndroidTV(): Boolean = true

        @JavascriptInterface
        fun getInstalledApps(): String {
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
                } catch (_: Exception) {
                    emptyList()
                }
                for (info in resolved) {
                    val pkg = info.activityInfo?.packageName ?: continue
                    if (pkg == packageName || seen.contains(pkg)) continue
                    seen.add(pkg)

                    val label = info.loadLabel(pm)?.toString()?.trim().takeUnless { it.isNullOrEmpty() }
                        ?: pkg
                    val icon = try {
                        drawableToBase64(info.loadIcon(pm))
                    } catch (_: Exception) {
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
            return array.toString()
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
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun openTvSettings() {
            runOnUiThread {
                try {
                    startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                } catch (_: Exception) {
                }
            }
        }

        @JavascriptInterface
        fun setVideoMuted(muted: Boolean) {
            runOnUiThread {
                videoMuted = muted
                applyVolumeAndSpeed(mediaPlayer)
            }
        }

        @JavascriptInterface
        fun setVideoVolume(volume: Float) {
            runOnUiThread {
                videoVolume = volume
                applyVolumeAndSpeed(mediaPlayer)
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
                } catch (_: Exception) {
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
                applyVolumeAndSpeed(mediaPlayer)
            }
        }
    }
}
