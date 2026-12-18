package com.agntiapro.android;

import android.app.role.RoleManager;
import android.content.Intent;
import android.os.Build;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.ActivityCallback;

@CapacitorPlugin(name = "AgntiaAssistant")
public class AssistantRolePlugin extends Plugin {
    private RoleManager manager() {
        return Build.VERSION.SDK_INT >= 29 ? getContext().getSystemService(RoleManager.class) : null;
    }
    private JSObject state() {
        JSObject result = new JSObject();
        RoleManager rm = manager();
        boolean available = rm != null && rm.isRoleAvailable(RoleManager.ROLE_ASSISTANT);
        result.put("available", available);
        result.put("held", available && rm.isRoleHeld(RoleManager.ROLE_ASSISTANT));
        return result;
    }
    @PluginMethod public void status(PluginCall call) { call.resolve(state()); }
    @PluginMethod public void requestRole(PluginCall call) {
        RoleManager rm = manager();
        if (rm == null || !rm.isRoleAvailable(RoleManager.ROLE_ASSISTANT) || rm.isRoleHeld(RoleManager.ROLE_ASSISTANT)) {
            call.resolve(state()); return;
        }
        try {
            Intent intent = rm.createRequestRoleIntent(RoleManager.ROLE_ASSISTANT);
            startActivityForResult(call, intent, "roleResult");
        } catch (Exception e) { call.reject("Assistant role unavailable"); }
    }
    @ActivityCallback private void roleResult(PluginCall call, ActivityResult result) {
        if (call != null) call.resolve(state());
    }
}
