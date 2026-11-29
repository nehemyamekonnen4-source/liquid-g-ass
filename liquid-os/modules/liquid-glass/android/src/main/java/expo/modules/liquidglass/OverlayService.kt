package expo.modules.liquidglass

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.ServiceInfo
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout

/**
 * Draws two non-interactive translucent "glass" bars (status bar area and
 * navigation area). Touches always pass through. Stopping the service removes
 * every view it added.
 */
class OverlayService : Service() {
  private val added = mutableListOf<View>()
  private var wm: WindowManager? = null

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    startAsForeground()
    val prefs = getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    val stop = intent?.action == ACTION_STOP
    if (stop || !prefs.getBoolean(KEY_ENABLED, false) || !Settings.canDrawOverlays(this)) {
      shutdown()
      return START_NOT_STICKY
    }
    render(prefs)
    return START_STICKY
  }

  override fun onDestroy() {
    removeViews()
    super.onDestroy()
  }

  private fun startAsForeground() {
    val nm = getSystemService(NotificationManager::class.java)
    nm.createNotificationChannel(
      NotificationChannel(CHANNEL, "Liquid OS", NotificationManager.IMPORTANCE_MIN)
    )
    val launch = packageManager.getLaunchIntentForPackage(packageName)
    val pi = PendingIntent.getActivity(this, 0, launch, PendingIntent.FLAG_IMMUTABLE)
    val n = Notification.Builder(this, CHANNEL)
      .setContentTitle("Liquid OS is on")
      .setContentText("Open the app to switch it off")
      .setSmallIcon(android.R.drawable.ic_menu_view)
      .setContentIntent(pi)
      .setOngoing(true)
      .build()
    if (Build.VERSION.SDK_INT >= 34) {
      startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(NOTIF_ID, n)
    }
  }

  private fun shutdown() {
    removeViews()
    stopForeground(STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  private fun removeViews() {
    val m = wm ?: return
    for (v in added) {
      try { m.removeView(v) } catch (_: Exception) {}
    }
    added.clear()
  }

  private fun sysDimen(name: String, fallback: Int): Int {
    val id = resources.getIdentifier(name, "dimen", "android")
    return if (id > 0) resources.getDimensionPixelSize(id) else fallback
  }

  private fun withAlpha(c: Int, a: Int): Int =
    Color.argb(a.coerceIn(0, 255), Color.red(c), Color.green(c), Color.blue(c))

  private fun render(p: SharedPreferences) {
    removeViews()
    val m = getSystemService(Context.WINDOW_SERVICE) as WindowManager
    wm = m
    val transparency = p.getInt(KEY_TRANSPARENCY, 55).coerceIn(0, 100)
    val blur = p.getInt(KEY_BLUR, 40).coerceIn(0, 100)
    val dark = p.getBoolean(KEY_DARK, true)
    val density = resources.displayMetrics.density

    val alpha = (transparency / 100f * 0.8f * 255f).toInt()
    val base = if (dark) Color.rgb(14, 18, 32) else Color.rgb(246, 249, 255)
    val blurPx = (blur / 100f * 48f * density).toInt()

    val topH = sysDimen("status_bar_height", (28 * density).toInt())
    val bottomH = sysDimen("navigation_bar_height", (20 * density).toInt())

    if (topH > 0) addBar(m, Gravity.TOP, topH, alpha, base, blurPx, dark, density)
    if (bottomH > 0) addBar(m, Gravity.BOTTOM, bottomH, alpha, base, blurPx, dark, density)
  }

  private fun addBar(
    m: WindowManager, gravity: Int, height: Int, alpha: Int, base: Int,
    blurPx: Int, dark: Boolean, density: Float
  ) {
    val root = FrameLayout(this)
    val strong = withAlpha(base, alpha)
    val soft = withAlpha(base, (alpha * 0.55f).toInt())
    val colors = if (gravity == Gravity.TOP) intArrayOf(strong, soft) else intArrayOf(soft, strong)
    root.background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, colors)

    // Thin specular highlight on the inner edge of each bar.
    val line = View(this)
    line.setBackgroundColor(Color.argb(if (dark) 70 else 120, 255, 255, 255))
    val lineGravity = if (gravity == Gravity.TOP) Gravity.BOTTOM else Gravity.TOP
    root.addView(
      line,
      FrameLayout.LayoutParams(
        FrameLayout.LayoutParams.MATCH_PARENT,
        maxOf(1, density.toInt()),
        lineGravity
      )
    )

    val lp = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      height,
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
        WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
        WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
        WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
        WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
      PixelFormat.TRANSLUCENT
    )
    lp.gravity = gravity

    if (Build.VERSION.SDK_INT >= 31 && blurPx > 0 && m.isCrossWindowBlurEnabled) {
      lp.flags = lp.flags or WindowManager.LayoutParams.FLAG_BLUR_BEHIND
      lp.blurBehindRadius = blurPx
    }

    try {
      m.addView(root, lp)
      added.add(root)
    } catch (_: Exception) {
    }
  }

  companion object {
    const val PREFS = "liquid_os"
    const val KEY_ENABLED = "enabled"
    const val KEY_TRANSPARENCY = "transparency"
    const val KEY_BLUR = "blur"
    const val KEY_DARK = "dark"
    const val KEY_STYLE = "style"
    const val ACTION_STOP = "expo.modules.liquidglass.STOP"
    private const val CHANNEL = "liquid_os_overlay"
    private const val NOTIF_ID = 4201
  }
}
