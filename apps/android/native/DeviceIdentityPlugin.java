package com.agntiapro.android;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.UUID;

@CapacitorPlugin(name = "AgntiaDeviceIdentity")
public class DeviceIdentityPlugin extends Plugin {
    @PluginMethod
    public synchronized void identity(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences("agntia_installation_v1", Context.MODE_PRIVATE);
        String id = prefs.getString("id", null);
        if (id == null) {
            id = UUID.randomUUID().toString();
            if (!prefs.edit().putString("id", id).commit()) {
                call.reject("No se pudo guardar la identidad");
                return;
            }
        }
        JSObject result = new JSObject();
        result.put("installationId", id);
        call.resolve(result);
    }
}
