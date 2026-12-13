package com.personal.expensetracker;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * 4x2 home-screen widget: month, today's spend, a glass TOTAL panel, an eye that hides the amounts and
 * a "+" quick-add button. The look is drawn by {@link WidgetRenderer}; the web app pushes pre-formatted
 * numbers through {@link WidgetBridgePlugin}.
 */
public class ExpenseWidget extends AppWidgetProvider {

    static final String PREFS = "expense_widget";
    static final String KEY_HIDDEN = "hidden";
    static final String ADD_URL = "expensetracker://add";
    static final String ACTION_TOGGLE_HIDDEN = "com.personal.expensetracker.TOGGLE_HIDDEN";

    /** ViewFlipper children: 0 = numbers, 1 = dots. */
    private static final int SHOWN = 0, HIDDEN = 1;

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, build(context, manager, id));
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle newOptions) {
        manager.updateAppWidget(id, build(context, manager, id)); // re-draw at the new size
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (ACTION_TOGGLE_HIDDEN.equals(intent.getAction())) {
            setHidden(context, !prefs(context).getBoolean(KEY_HIDDEN, false));
            return;
        }
        super.onReceive(context, intent);
    }

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** Both bitmaps are already on the home screen, so flipping only switches the child (with a fade). */
    static void setHidden(Context context, boolean hidden) {
        prefs(context).edit().putBoolean(KEY_HIDDEN, hidden).apply();
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        for (int id : ids(context, manager)) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_expense);
            v.setDisplayedChild(R.id.widget_flip, hidden ? HIDDEN : SHOWN);
            manager.partiallyUpdateAppWidget(id, v);
        }
    }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        for (int id : ids(context, manager)) manager.updateAppWidget(id, build(context, manager, id));
    }

    private static int[] ids(Context context, AppWidgetManager manager) {
        return manager.getAppWidgetIds(new ComponentName(context, ExpenseWidget.class));
    }

    private static RemoteViews build(Context context, AppWidgetManager manager, int id) {
        SharedPreferences p = prefs(context);
        Date now = new Date();
        String month = new SimpleDateFormat("yyyy-MM", Locale.US).format(now);
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(now);

        // Numbers saved yesterday / last month are stale: show zero until the app pushes fresh ones.
        boolean sameMonth = month.equals(p.getString("month", ""));
        boolean sameDay = today.equals(p.getString("today", ""));
        String monthName = new SimpleDateFormat("MMMM", Locale.ENGLISH).format(now).toUpperCase(Locale.ENGLISH);
        String monthTotal = sameMonth ? p.getString("monthTotal", "₹0") : "₹0";
        String todayTotal = sameDay ? p.getString("todayTotal", "₹0") : "₹0";
        boolean hidden = p.getBoolean(KEY_HIDDEN, false);

        // Size in px from the launcher's reported size (portrait: min width × max height).
        Bundle o = manager.getAppWidgetOptions(id);
        int wDp = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
        int hDp = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        if (wDp <= 0 || hDp <= 0) {
            wDp = 320;
            hDp = 160;
        }
        float density = context.getResources().getDisplayMetrics().density;
        float scale = Math.min(density, 900f / wDp); // keep bitmaps well under the RemoteViews size limit
        int w = Math.max(1, Math.round(wDp * scale)), h = Math.max(1, Math.round(hDp * scale));

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_expense);
        v.setImageViewBitmap(R.id.widget_img_shown,
                WidgetRenderer.render(context, w, h, monthName, todayTotal, monthTotal, false));
        v.setImageViewBitmap(R.id.widget_img_hidden,
                WidgetRenderer.render(context, w, h, monthName, todayTotal, monthTotal, true));
        v.setDisplayedChild(R.id.widget_flip, hidden ? HIDDEN : SHOWN);

        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;

        Intent open = new Intent(context, MainActivity.class)
                .setAction(Intent.ACTION_MAIN)
                .addCategory(Intent.CATEGORY_LAUNCHER)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(R.id.widget_root, PendingIntent.getActivity(context, 1, open, flags));

        Intent add = new Intent(Intent.ACTION_VIEW, Uri.parse(ADD_URL), context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(R.id.widget_add_hit, PendingIntent.getActivity(context, 2, add, flags));

        Intent toggle = new Intent(context, ExpenseWidget.class).setAction(ACTION_TOGGLE_HIDDEN);
        v.setOnClickPendingIntent(R.id.widget_eye_hit, PendingIntent.getBroadcast(context, 3, toggle, flags));

        return v;
    }
}
