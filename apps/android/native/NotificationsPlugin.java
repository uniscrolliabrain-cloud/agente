package com.agntiapro.android;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "AgntiaNotifications", permissions = {
    @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
})
public class NotificationsPlugin extends Plugin {
    @PluginMethod
    public void status(PluginCall call) {
        NotificationManager manager = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        JSObject result = new JSObject();
        result.put("enabled", manager != null && manager.areNotificationsEnabled());
        call.resolve(result);
    }

    @PluginMethod
    public void enable(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "permissionResult");
            return;
        }
        permissionResult(call);
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        NotificationManager manager = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null && manager.areNotificationsEnabled() && Build.VERSION.SDK_INT >= 26) {
            manager.createNotificationChannel(new NotificationChannel("agntia_updates", "Actualizaciones de AgntiaPro", NotificationManager.IMPORTANCE_DEFAULT));
        }
        status(call);
    }
}
