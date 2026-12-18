package com.agntiapro.android;

import android.os.Build;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AgntiaDevice")
public class DeviceInfoPlugin extends Plugin {
    @PluginMethod
    public void capabilities(PluginCall call) {
        PackageManager pm = getContext().getPackageManager();
        JSObject result = new JSObject();
        result.put("platform", "android");
        result.put("sdk", Build.VERSION.SDK_INT);
        result.put("cameraHardware", pm.hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY));
        result.put("microphoneHardware", pm.hasSystemFeature(PackageManager.FEATURE_MICROPHONE));
        result.put("documentPicker", true);
        result.put("notificationRuntimePermission", Build.VERSION.SDK_INT >= 33);
        result.put("externalAppControlEnabled", false);
        call.resolve(result);
    }
}
