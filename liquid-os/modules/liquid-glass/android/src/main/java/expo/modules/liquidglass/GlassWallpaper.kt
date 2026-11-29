package expo.modules.liquidglass

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader

/** Draws an iOS-style "liquid glass" wallpaper: soft colour fields plus glass lenses. */
object GlassWallpaper {
  private class Pal(
    val darkTop: String, val darkBottom: String,
    val lightTop: String, val lightBottom: String,
    val blobs: List<String>
  )

  private val palettes = mapOf(
    "aurora" to Pal("#060C24", "#0B1F5C", "#EAF2FF", "#CFE0FF",
      listOf("#0A84FF", "#7C5CFF", "#22D3EE", "#FF4FA3")),
    "sunset" to Pal("#1A0B24", "#3A1030", "#FFF1E8", "#FFD9E6",
      listOf("#FF7A45", "#FF3D81", "#8E5CFF", "#FFB347")),
    "mint" to Pal("#04161A", "#06302F", "#E8FFF7", "#CDF5EA",
      listOf("#20E3B2", "#22D3EE", "#3B82F6", "#A3E635")),
    "graphite" to Pal("#0A0B0E", "#1E2128", "#F2F4F8", "#DDE2EB",
      listOf("#8E9AAF", "#5B6B8C", "#C7D2E8", "#3B4A66"))
  )

  fun render(w: Int, h: Int, style: String, dark: Boolean): Bitmap {
    val pal = palettes[style] ?: palettes.getValue("aurora")
    val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
    val c = Canvas(bmp)
    val fw = w.toFloat()
    val fh = h.toFloat()

    val base = Paint(Paint.ANTI_ALIAS_FLAG)
    base.shader = LinearGradient(
      0f, 0f, 0f, fh,
      Color.parseColor(if (dark) pal.darkTop else pal.lightTop),
      Color.parseColor(if (dark) pal.darkBottom else pal.lightBottom),
      Shader.TileMode.CLAMP
    )
    c.drawRect(0f, 0f, fw, fh, base)

    val strength = if (dark) 1f else 0.7f
    blob(c, fw * 0.15f, fh * 0.18f, fw * 0.95f, Color.parseColor(pal.blobs[0]), (235 * strength).toInt())
    blob(c, fw * 0.95f, fh * 0.38f, fw * 0.85f, Color.parseColor(pal.blobs[1]), (220 * strength).toInt())
    blob(c, fw * 0.20f, fh * 0.78f, fw * 0.90f, Color.parseColor(pal.blobs[2]), (220 * strength).toInt())
    blob(c, fw * 0.85f, fh * 0.92f, fw * 0.70f, Color.parseColor(pal.blobs[3]), (190 * strength).toInt())

    lens(c, fw * 0.62f, fh * 0.62f, fw * 0.34f)
    lens(c, fw * 0.24f, fh * 0.46f, fw * 0.17f)
    lens(c, fw * 0.82f, fh * 0.20f, fw * 0.11f)
    return bmp
  }

  private fun blob(c: Canvas, x: Float, y: Float, r: Float, color: Int, alpha: Int) {
    val p = Paint(Paint.ANTI_ALIAS_FLAG)
    val center = Color.argb(alpha.coerceIn(0, 255), Color.red(color), Color.green(color), Color.blue(color))
    val edge = Color.argb(0, Color.red(color), Color.green(color), Color.blue(color))
    p.shader = RadialGradient(x, y, r, intArrayOf(center, edge), floatArrayOf(0f, 1f), Shader.TileMode.CLAMP)
    c.drawCircle(x, y, r, p)
  }

  private fun lens(c: Canvas, x: Float, y: Float, r: Float) {
    val fill = Paint(Paint.ANTI_ALIAS_FLAG)
    fill.shader = RadialGradient(
      x - r * 0.3f, y - r * 0.35f, r * 1.25f,
      intArrayOf(Color.argb(70, 255, 255, 255), Color.argb(14, 255, 255, 255), Color.argb(34, 255, 255, 255)),
      floatArrayOf(0f, 0.65f, 1f), Shader.TileMode.CLAMP
    )
    c.drawCircle(x, y, r, fill)

    val rim = Paint(Paint.ANTI_ALIAS_FLAG)
    rim.style = Paint.Style.STROKE
    rim.strokeWidth = maxOf(2f, r * 0.02f)
    rim.shader = LinearGradient(
      x - r, y - r, x + r, y + r,
      intArrayOf(Color.argb(200, 255, 255, 255), Color.argb(20, 255, 255, 255), Color.argb(110, 255, 255, 255)),
      floatArrayOf(0f, 0.55f, 1f), Shader.TileMode.CLAMP
    )
    c.drawCircle(x, y, r, rim)

    val spec = Paint(Paint.ANTI_ALIAS_FLAG)
    spec.color = Color.argb(120, 255, 255, 255)
    c.drawOval(RectF(x - r * 0.62f, y - r * 0.80f, x - r * 0.05f, y - r * 0.50f), spec)
  }
}
