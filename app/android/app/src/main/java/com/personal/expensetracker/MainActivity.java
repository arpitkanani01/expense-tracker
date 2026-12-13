package com.personal.expensetracker;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetBridgePlugin.class);
        dropStaleAddLink(savedInstanceState);
        super.onCreate(savedInstanceState);
    }

    /**
     * After the widget "+" was used once, Android keeps that intent as the task's launch intent and
     * hands it back whenever the app is reopened from Recents or restored after being killed — which
     * would open "Add expense" again after the PIN. Only a fresh tap on "+" should do that.
     */
    private void dropStaleAddLink(Bundle savedInstanceState) {
        Intent intent = getIntent();
        if (intent == null || intent.getData() == null) return;
        if (!ExpenseWidget.ADD_URL.equals(intent.getDataString())) return;
        boolean fromRecents = (intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0;
        if (fromRecents || savedInstanceState != null) {
            setIntent(new Intent(intent).setData(null).setAction(Intent.ACTION_MAIN));
        }
    }
}
