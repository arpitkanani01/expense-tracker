package com.personal.expensetracker;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BlurMaskFilter;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;

import androidx.core.content.ContextCompat;
import androidx.core.content.res.ResourcesCompat;

/**
 * Draws the widget as one bitmap so it can have things RemoteViews can't: the Anton display font,
 * colour blocks and the lime + tile.
 *
 * "Gridster" palette (same as the app): black base, violet TOTAL block, lime + tile, white type.
 * Layout follows a 400x200 reference; every size is in units of u = height / 200.
 * Tap zones in widget_expense.xml: eye = top-left 55%x30%, + = bottom-right 28%x48%.
 */
final class WidgetRenderer {

    static final int BLACK = 0xFF000000;
    static final int VIOLET = 0xFF7D39EB;
    static final int LIME = 0xFFC6FF33;
    static final int WHITE = 0xFFFFFFFF;
    static final int WHITE_SOFT = 0x99FFFFFF; // 60% white for labels

    private WidgetRenderer() {}

    static Bitmap render(Context ctx, int w, int h, String month, String today, String total, boolean hidden) {
        float u = h / 200f;
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);

        c.drawColor(BLACK);

        Typeface anton = ResourcesCompat.getFont(ctx, R.font.anton);
        if (anton == null) anton = Typeface.create("sans-serif-condensed", Typeface.BOLD);
        Typeface bold = Typeface.create("sans-serif", Typeface.BOLD);
        Typeface medium = Typeface.create("sans-serif-medium", Typeface.NORMAL);
        Typeface light = Typeface.create("sans-serif-light", Typeface.NORMAL);

        float pad = 14 * u;
        float gap = 8 * u;
        float tileH = 92 * u;
        float radius = 26 * u;

        // --- month + eye (top-left)
        Paint label = text(bold, 18 * u, WHITE);
        label.setLetterSpacing(0.04f);
        float monthBase = 40 * u;
        float textX = pad + 10 * u;
        c.drawText(month, textX, monthBase, label);
        float eyeX = textX + label.measureText(month) + 9 * u;
        float eyeSize = 16 * u;
        drawIcon(ctx, c, hidden ? R.drawable.ic_widget_eye_off : R.drawable.ic_widget_eye,
                eyeX, monthBase - 14 * u, eyeSize, 0x99);

        // --- today (top-right): lime dot + label, amount below
        Paint small = text(medium, 11.5f * u, WHITE_SOFT);
        small.setLetterSpacing(0.14f);
        small.setTextAlign(Paint.Align.RIGHT);
        float right = w - pad - 10 * u;
        c.drawText("TODAY", right, 34 * u, small);
        Paint dot = new Paint(Paint.ANTI_ALIAS_FLAG);
        dot.setColor(LIME);
        c.drawCircle(right - small.measureText("TODAY") - 8 * u, 30 * u, 3 * u, dot);
        drawAmount(c, today, hidden, right, 70 * u, true, anton, light, 32 * u, 22 * u, WHITE);

        // --- + tile (bottom-right, lime square)
        RectF plusTile = new RectF(w - pad - tileH, h - pad - tileH, w - pad, h - pad);
        drawPlusTile(c, plusTile, radius, u);

        // --- TOTAL block (bottom-left, violet, fills up to the + tile)
        RectF box = new RectF(pad, h - pad - tileH, plusTile.left - gap, h - pad);
        drawVioletBlock(c, box, radius, u);
        Paint boxLabel = text(medium, 11.5f * u, 0xCCFFFFFF);
        boxLabel.setLetterSpacing(0.14f);
        c.drawText("TOTAL", box.left + 16 * u, box.top + 26 * u, boxLabel);
        drawAmount(c, total, hidden, box.left + 15 * u, box.bottom - 16 * u, false, anton, light, 44 * u, 26 * u, WHITE);

        drawEdge(c, w, h, 34 * u, u);
        roundCorners(bmp, 34 * u);
        return bmp;
    }

    /** Hairline white edge so the black widget still reads on dark wallpapers. */
    private static void drawEdge(Canvas c, int w, int h, float radius, float u) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(1.2f * u);
        p.setColor(0x1FFFFFFF);
        float i = 0.6f * u;
        c.drawRoundRect(new RectF(i, i, w - i, h - i), radius - i, radius - i, p);
    }

    /** Violet block with soft light from the top-right and a faint disc pattern (like the app hero). */
    private static void drawVioletBlock(Canvas c, RectF r, float radius, float u) {
        Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
        fill.setColor(VIOLET);
        c.drawRoundRect(r, radius, radius, fill);

        c.save();
        Path clip = new Path();
        clip.addRoundRect(r, radius, radius, Path.Direction.CW);
        c.clipPath(clip);

        Paint light = new Paint(Paint.ANTI_ALIAS_FLAG);
        light.setShader(new RadialGradient(r.right, r.top, r.width() * 0.7f, 0x2EFFFFFF, 0x00FFFFFF, Shader.TileMode.CLAMP));
        c.drawRect(r, light);

        // disc field fading out from the top-right corner
        float step = 13 * u, dr = 4.6f * u, reach = 70 * u;
        Paint disc = new Paint(Paint.ANTI_ALIAS_FLAG);
        for (float y = r.top + step / 2; y < r.top + reach; y += step) {
            for (float x = r.right - step / 2; x > r.right - reach * 1.6f; x -= step) {
                float d = (float) Math.hypot((r.right - x) / 1.6f, y - r.top) / reach;
                if (d >= 1f) continue;
                disc.setColor(Color.argb((int) (40 * (1f - d)), 255, 255, 255));
                c.drawCircle(x, y, dr, disc);
            }
        }
        c.restore();
    }

    private static void drawPlusTile(Canvas c, RectF r, float radius, float u) {
        Paint glow = new Paint(Paint.ANTI_ALIAS_FLAG);
        glow.setColor(0x40C6FF33);
        glow.setMaskFilter(new BlurMaskFilter(14 * u, BlurMaskFilter.Blur.NORMAL));
        c.drawRoundRect(new RectF(r.left + 8 * u, r.top + 12 * u, r.right - 8 * u, r.bottom + 2 * u), radius, radius, glow);

        Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
        fill.setColor(LIME);
        c.drawRoundRect(r, radius, radius, fill);

        Paint plus = new Paint(Paint.ANTI_ALIAS_FLAG);
        plus.setColor(BLACK);
        plus.setStrokeWidth(3.4f * u);
        plus.setStrokeCap(Paint.Cap.ROUND);
        float cx = r.centerX(), cy = r.centerY(), a = 13 * u;
        c.drawLine(cx - a, cy, cx + a, cy, plus);
        c.drawLine(cx, cy - a, cx, cy + a, plus);
    }

    /** "₹" in light sans + digits in Anton, or four dots when hidden. */
    private static void drawAmount(Canvas c, String value, boolean hidden, float x, float base, boolean alignRight,
                                   Typeface digitsFace, Typeface symFace, float digitSize, float symSize, int color) {
        Paint digits = text(digitsFace, digitSize, color);
        Paint sym = text(symFace, symSize, color);
        String num = value.startsWith("₹") ? value.substring(1) : value;
        float gap = digitSize * 0.07f;
        float numW = hidden ? dotsWidth(digitSize) : digits.measureText(num);
        float total = sym.measureText("₹") + gap + numW;
        float left = alignRight ? x - total : x;
        c.drawText("₹", left, base, sym);
        float nx = left + sym.measureText("₹") + gap;
        if (!hidden) {
            c.drawText(num, nx, base, digits);
            return;
        }
        Rect cap = new Rect();
        digits.getTextBounds("0", 0, 1, cap);
        float cy = base + cap.exactCenterY();
        float d = digitSize * 0.17f, step = digitSize * 0.3f;
        for (int i = 0; i < 4; i++) c.drawCircle(nx + d / 2 + i * step, cy, d / 2, digits);
    }

    private static float dotsWidth(float digitSize) {
        return digitSize * 0.17f + 3 * digitSize * 0.3f;
    }

    private static void drawIcon(Context ctx, Canvas c, int res, float x, float y, float size, int alpha) {
        Drawable d = ContextCompat.getDrawable(ctx, res);
        if (d == null) return;
        d = d.mutate();
        d.setTint(WHITE);
        d.setBounds((int) x, (int) y, (int) (x + size), (int) (y + size));
        d.setAlpha(alpha);
        d.draw(c);
    }

    private static void roundCorners(Bitmap bmp, float radius) {
        Bitmap mask = Bitmap.createBitmap(bmp.getWidth(), bmp.getHeight(), Bitmap.Config.ALPHA_8);
        Canvas mc = new Canvas(mask);
        Paint mp = new Paint(Paint.ANTI_ALIAS_FLAG);
        mc.drawRoundRect(new RectF(0, 0, bmp.getWidth(), bmp.getHeight()), radius, radius, mp);
        Paint p = new Paint();
        p.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.DST_IN));
        new Canvas(bmp).drawBitmap(mask, 0, 0, p);
    }

    private static Paint text(Typeface face, float size, int color) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        p.setTypeface(face);
        p.setTextSize(size);
        p.setColor(color);
        return p;
    }
}
