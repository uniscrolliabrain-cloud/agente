package com.agntiapro.android;

import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import android.util.Base64;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

@CapacitorPlugin(name = "SessionVault")
public class SessionVaultPlugin extends Plugin {
    private static final String ALIAS = "agntiapro.session.v1";
    private AtomicFile vault() {
        return new AtomicFile(new File(getContext().getNoBackupFilesDir(), "session-v1"));
    }
    private KeyStore store() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        return ks;
    }
    private SecretKey key(boolean create) throws Exception {
        KeyStore ks = store();
        if (ks.containsAlias(ALIAS)) return (SecretKey) ks.getKey(ALIAS, null);
        if (!create) throw new IllegalStateException("Missing key");
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256).build());
        return g.generateKey();
    }
    @PluginMethod
    public synchronized void write(PluginCall call) {
        String value = call.getString("value");
        if (value == null || value.length() > 32768) { call.reject("Invalid session"); return; }
        AtomicFile f = vault();
        FileOutputStream out = null;
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, key(true));
            String encoded = Base64.encodeToString(c.getIV(), Base64.NO_WRAP) + ":" +
                Base64.encodeToString(c.doFinal(value.getBytes(StandardCharsets.UTF_8)), Base64.NO_WRAP);
            out = f.startWrite();
            out.write(encoded.getBytes(StandardCharsets.UTF_8));
            f.finishWrite(out);
            call.resolve();
        } catch (Exception e) {
            if (out != null) f.failWrite(out);
            call.reject("Session vault write failed");
        }
    }
    @PluginMethod
    public synchronized void read(PluginCall call) {
        try {
            JSObject result = new JSObject();
            AtomicFile f = vault();
            if (f.getBaseFile().exists()) {
                String[] parts = new String(f.readFully(), StandardCharsets.UTF_8).split(":", -1);
                if (parts.length != 2) throw new IllegalStateException("Invalid vault");
                Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
                c.init(Cipher.DECRYPT_MODE, key(false), new GCMParameterSpec(128, Base64.decode(parts[0], Base64.NO_WRAP)));
                result.put("value", new String(c.doFinal(Base64.decode(parts[1], Base64.NO_WRAP)), StandardCharsets.UTF_8));
            }
            call.resolve(result);
        } catch (Exception e) { call.reject("Session vault read failed"); }
    }
    @PluginMethod
    public synchronized void clear(PluginCall call) {
        try {
            store().deleteEntry(ALIAS);
            vault().delete();
            call.resolve();
        } catch (Exception e) { call.reject("Session vault clear failed"); }
    }
}
