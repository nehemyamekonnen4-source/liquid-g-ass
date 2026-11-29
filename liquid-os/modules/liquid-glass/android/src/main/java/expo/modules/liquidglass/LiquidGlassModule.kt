package expo.modules.liquidglass

import android.app.WallpaperManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.view.WindowManager
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LiquidGlassModule : Module() {
  private val appCtx: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private fun prefs() = appCtx.getSharedPreferences(OverlayService.PREFS, Context.MODE_PRIVATE)

  private fun sendToService(stop: Boolean) {
    val intent = Intent(appCtx, OverlayService::class.java)
    if (stop) intent.action = OverlayService.ACTION_STOP
    appCtx.startForegroundService(intent)
  }

  private fun applyOverlay() {
    val enabled = prefs().getBoolean(OverlayService.KEY_ENABLED, false)
    if (enabled && Settings.canDrawOverlays(appCtx)) {
      sendToService(false)
    } else {
      sendToService(true)
    }
  }

  override fun definition() = ModuleDefinition {
    Name("LiquidGlass")

    Function("getSettings") {
      val p = prefs()
      mapOf<String, Any>(
        "enabled" to p.getBoolean(OverlayService.KEY_ENABLED, false),
        "transparency" to p.getInt(OverlayService.KEY_TRANSPARENCY, 55),
        "blur" to p.getInt(OverlayService.KEY_BLUR, 40),
        "dark" to p.getBoolean(OverlayService.KEY_DARK, true),
        "style" to (p.getString(OverlayService.KEY_STYLE, "aurora") ?: "aurora")
      )
    }

    Function("setSettings") { enabled: Boolean, transparency: Int, blur: Int, dark: Boolean, style: String ->
      prefs().edit()
        .putBoolean(OverlayService.KEY_ENABLED, enabled)
        .putInt(OverlayService.KEY_TRANSPARENCY, transparency)
        .putInt(OverlayService.KEY_BLUR, blur)
        .putBoolean(OverlayService.KEY_DARK, dark)
        .putString(OverlayService.KEY_STYLE, style)
        .apply()
      applyOverlay()
    }

    Function("hasOverlayPermission") {
      Settings.canDrawOverlays(appCtx)
    }

    Function("openOverlaySettings") {
      val intent = Intent(
        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
        Uri.parse("package:" + appCtx.packageName)
      )
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      appCtx.startActivity(intent)
    }

    Function("isBlurSupported") {
      if (Build.VERSION.SDK_INT >= 31) {
        val wm = appCtx.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        wm.isCrossWindowBlurEnabled
      } else {
        false
      }
    }

    // target: 0 = lock + home, 1 = lock screen only, 2 = home screen only
    AsyncFunction("setGlassWallpaper") { style: String, target: Int, dark: Boolean ->
      val dm = appCtx.resources.displayMetrics
      val bmp = GlassWallpaper.render(dm.widthPixels, dm.heightPixels, style, dark)
      val which = when (target) {
        1 -> WallpaperManager.FLAG_LOCK
        2 -> WallpaperManager.FLAG_SYSTEM
        else -> WallpaperManager.FLAG_SYSTEM or WallpaperManager.FLAG_LOCK
      }
      WallpaperManager.getInstance(appCtx).setBitmap(bmp, null, true, which)
      bmp.recycle()
    }
  }
}
