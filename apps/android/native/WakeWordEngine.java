package com.agntiapro.android;

/** Local inference boundary. Implementations must not transmit PCM off-device. */
public interface WakeWordEngine extends AutoCloseable {
    int SAMPLE_RATE_HZ = 16000;
    /** Exact number of mono PCM16 samples required per inference frame. */
    int frameSamples();
    /** Returns true only when the configured activation phrase is detected. */
    boolean detect(short[] frame);
    /** Discard temporal inference state when listening stops. */
    void reset();
    @Override void close();
}
