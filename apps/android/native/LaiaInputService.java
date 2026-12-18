package com.agntiapro.android;

import android.inputmethodservice.InputMethodService;
import android.text.InputType;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;

/** IME foundation. No surrounding text collection or network access. */
public class LaiaInputService extends InputMethodService {
    private long editorEpoch;
    @Override public void onStartInput(EditorInfo info, boolean restarting) {
        super.onStartInput(info, restarting);
        editorEpoch++;
    }
    @Override public void onFinishInput() {
        editorEpoch++;
        super.onFinishInput();
    }
    protected final long currentEditorEpoch() { return editorEpoch; }
    protected final boolean commitConfirmedText(String text, long epoch) {
        if (epoch != editorEpoch || text == null || text.isEmpty() || text.length() > 32768) return false;
        EditorInfo info = getCurrentInputEditorInfo();
        if (info == null) return false;
        int cls = info.inputType & InputType.TYPE_MASK_CLASS;
        int variation = info.inputType & InputType.TYPE_MASK_VARIATION;
        if (cls != InputType.TYPE_CLASS_TEXT) return false;
        if (variation == InputType.TYPE_TEXT_VARIATION_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD) return false;
        InputConnection connection = getCurrentInputConnection();
        return connection != null && connection.commitText(text, 1);
    }
}
