package com.agntiapro.android;

import android.media.AudioRecord;
import android.media.AudioFormat;
import android.media.MediaRecorder;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicBoolean;

/** Single-use capture loop. Caller must hold microphone permission and foreground eligibility. */
public final class WakeWordCapture {
    private final AtomicBoolean stopped = new AtomicBoolean(false);
    public void stop() { stopped.set(true); }
    public void run(WakeWordEngine engine, Runnable onDetected) {
        AudioRecord recorder = null;
        short[] frame = null;
        try {
            int n = engine.frameSamples();
            if (n < 1 || n > 16000) throw new IllegalArgumentException("Invalid frame size");
            int min = AudioRecord.getMinBufferSize(16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            if (min <= 0) throw new IllegalStateException("Microphone unavailable");
            frame = new short[n];
            if (stopped.get()) return;
            recorder = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, 16000,
                AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, n * 4));
            if (recorder.getState() != AudioRecord.STATE_INITIALIZED) throw new IllegalStateException("Microphone unavailable");
            engine.reset();
            recorder.startRecording();
            int offset = 0;
            while (!stopped.get()) {
                int count = recorder.read(frame, offset, n - offset, AudioRecord.READ_NON_BLOCKING);
                if (count < 0) throw new IllegalStateException("Microphone read failed");
                if (count == 0) {
                    try { Thread.sleep(10); } catch (InterruptedException e) { Thread.currentThread().interrupt(); break; }
                    continue;
                }
                offset += count;
                if (offset == n) {
                    boolean detected = !stopped.get() && engine.detect(frame);
                    Arrays.fill(frame, (short) 0);
                    offset = 0;
                    if (detected && !stopped.get()) { stopped.set(true); break; }
                }
            }
        } finally {
            if (frame != null) Arrays.fill(frame, (short) 0);
            try {
                if (recorder != null) {
                    try { recorder.stop(); } finally { recorder.release(); }
                }
            } finally { engine.close(); }
        }
    }
}
