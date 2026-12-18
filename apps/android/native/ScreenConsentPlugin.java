package com.agntiapro.android;

import android.app.Activity;
import android.content.Context;
import android.media.projection.MediaProjectionManager;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.ActivityCallback;

@CapacitorPlugin(name = "AgntiaScreen")
public class ScreenConsentPlugin extends Plugin {
    @PluginMethod public void requestConsentProbe(PluginCall call) {
        MediaProjectionManager manager = (MediaProjectionManager)
            getContext().getSystemService(Context.MEDIA_PROJECTION_SERVICE);
        if (manager == null) { call.reject("Screen capture unavailable"); return; }
        try {
            startActivityForResult(call, manager.createScreenCaptureIntent(), "consentResult");
        } catch (Exception e) { call.reject("Screen capture unavailable"); }
    }
    @ActivityCallback private void consentResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject response = new JSObject();
        response.put("consented", result.getResultCode() == Activity.RESULT_OK && result.getData() != null);
        response.put("captureActive", false);
        // Deliberately discard the single-session consent token. No frames are captured.
        call.resolve(response);
    }
}
