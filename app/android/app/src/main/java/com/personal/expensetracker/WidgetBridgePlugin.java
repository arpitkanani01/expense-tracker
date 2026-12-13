package com.personal.expensetracker;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Receives the widget summary from the web app and redraws any widgets on the home screen. */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void update(PluginCall call) {
        ExpenseWidget.prefs(getContext())
                .edit()
                .putString("month", call.getString("month", ""))
                .putString("today", call.getString("today", ""))
                .putString("monthTotal", call.getString("monthTotal", "₹0"))
                .putString("todayTotal", call.getString("todayTotal", "₹0"))
                .putString("budgetLine", call.getString("budgetLine", ""))
                .putString("budgetPct", call.getString("budgetPct", ""))
                .putString("budgetFresh", call.getString("budgetFresh", ""))
                .apply();
        ExpenseWidget.refreshAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void getHidden(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("hidden", ExpenseWidget.prefs(getContext()).getBoolean(ExpenseWidget.KEY_HIDDEN, false));
        call.resolve(ret);
    }

    @PluginMethod
    public void setHidden(PluginCall call) {
        ExpenseWidget.setHidden(getContext(), Boolean.TRUE.equals(call.getBoolean("hidden", false)));
        call.resolve();
    }
}
