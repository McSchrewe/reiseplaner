package de.schrewe.reiseplaner;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Eigenes Plugin für den Abgleich zwischen zwei Handys (Bluetooth / WLAN Direct, ohne Internet)
        registerPlugin(NearbySyncPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
