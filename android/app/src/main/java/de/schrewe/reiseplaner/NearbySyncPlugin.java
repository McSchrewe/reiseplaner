package de.schrewe.reiseplaner;

import android.Manifest;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.nearby.Nearby;
import com.google.android.gms.nearby.connection.AdvertisingOptions;
import com.google.android.gms.nearby.connection.ConnectionInfo;
import com.google.android.gms.nearby.connection.ConnectionLifecycleCallback;
import com.google.android.gms.nearby.connection.ConnectionResolution;
import com.google.android.gms.nearby.connection.ConnectionsClient;
import com.google.android.gms.nearby.connection.ConnectionsStatusCodes;
import com.google.android.gms.nearby.connection.DiscoveredEndpointInfo;
import com.google.android.gms.nearby.connection.DiscoveryOptions;
import com.google.android.gms.nearby.connection.EndpointDiscoveryCallback;
import com.google.android.gms.nearby.connection.Payload;
import com.google.android.gms.nearby.connection.PayloadCallback;
import com.google.android.gms.nearby.connection.PayloadTransferUpdate;
import com.google.android.gms.nearby.connection.Strategy;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * Abgleich zwischen zwei Handys über Nearby Connections (Bluetooth + WLAN Direct, ohne Internet).
 *
 * Ablauf: Beide Handys starten gleichzeitig. Jedes sendet sein Signal und sucht nach dem anderen.
 * Das Handy mit dem alphabetisch kleineren Namen fragt die Verbindung an, beide nehmen an.
 * Danach schickt jede Seite ihren kompletten Stand (JSON) in Stücken von höchstens 30 kB.
 * Das Zusammenführen Eintrag für Eintrag passiert in der App (JavaScript).
 */
@CapacitorPlugin(
    name = "NearbySync",
    permissions = {
        @Permission(alias = "bt", strings = {
            Manifest.permission.BLUETOOTH_SCAN,
            Manifest.permission.BLUETOOTH_ADVERTISE,
            Manifest.permission.BLUETOOTH_CONNECT
        }),
        @Permission(alias = "wifi", strings = { Manifest.permission.NEARBY_WIFI_DEVICES }),
        @Permission(alias = "location", strings = {
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
        })
    }
)
public class NearbySyncPlugin extends Plugin {

    private static final String SERVICE_ID = "de.schrewe.reiseplaner.sync";
    private static final int CHUNK = 30000; // Nearby erlaubt bei BYTES höchstens 32 kB pro Paket
    private static final String MAGIC = "RP1";

    private final Handler main = new Handler(Looper.getMainLooper());
    private ConnectionsClient client;
    private String myName;
    private byte[] payload;
    private String peerId;
    private String peerName;
    private final Set<Long> outgoing = new HashSet<>();
    private boolean sentAll;
    private boolean receivedAll;
    private byte[][] inChunks;
    private int inCount;

    private String[] neededAliases() {
        int sdk = Build.VERSION.SDK_INT;
        if (sdk >= 33) return new String[] { "bt", "wifi", "location" };
        if (sdk >= 31) return new String[] { "bt", "location" };
        return new String[] { "location" };
    }

    private boolean allGranted() {
        for (String a : neededAliases()) {
            if (getPermissionState(a) != PermissionState.GRANTED) return false;
        }
        return true;
    }

    @PluginMethod
    public void start(PluginCall call) {
        String name = call.getString("name");
        String data = call.getString("payload");
        if (name == null || data == null) {
            call.reject("name und payload fehlen");
            return;
        }
        myName = name;
        payload = data.getBytes(StandardCharsets.UTF_8);
        if (allGranted()) {
            begin(call);
        } else {
            requestPermissionForAliases(neededAliases(), call, "permissionsDone");
        }
    }

    @PermissionCallback
    private void permissionsDone(PluginCall call) {
        if (!allGranted()) {
            call.reject("Ohne die Berechtigungen für Geräte in der Nähe und den genauen Standort klappt der Abgleich nicht.", "PERMISSION");
            return;
        }
        begin(call);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopAll();
        call.resolve();
    }

    private void reset() {
        peerId = null;
        peerName = null;
        outgoing.clear();
        sentAll = false;
        receivedAll = false;
        inChunks = null;
        inCount = 0;
    }

    private void begin(PluginCall call) {
        stopAll();
        reset();
        try {
            client = Nearby.getConnectionsClient(getContext());
        } catch (Exception e) {
            call.reject("Google-Dienste für Geräte in der Nähe nicht verfügbar: " + e.getMessage());
            return;
        }
        AdvertisingOptions ao = new AdvertisingOptions.Builder().setStrategy(Strategy.P2P_POINT_TO_POINT).build();
        DiscoveryOptions dop = new DiscoveryOptions.Builder().setStrategy(Strategy.P2P_POINT_TO_POINT).build();
        client.startAdvertising(myName, SERVICE_ID, lifecycle, ao)
            .addOnFailureListener(e -> status("error", "Sichtbar machen fehlgeschlagen: " + describe(e)));
        client.startDiscovery(SERVICE_ID, discovery, dop)
            .addOnFailureListener(e -> status("error", "Suche fehlgeschlagen: " + describe(e)));
        status("searching", "Suche das andere Handy …");
        call.resolve();
    }

    private void stopAll() {
        if (client != null) {
            try {
                client.stopAdvertising();
                client.stopDiscovery();
                client.stopAllEndpoints();
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    protected void handleOnDestroy() {
        stopAll();
        super.handleOnDestroy();
    }

    private final EndpointDiscoveryCallback discovery = new EndpointDiscoveryCallback() {
        @Override
        public void onEndpointFound(String endpointId, DiscoveredEndpointInfo info) {
            if (peerId != null) return;
            String other = info.getEndpointName();
            status("found", "Gefunden: " + shortName(other));
            // Nur eine Seite fragt an, sonst kreuzen sich die Anfragen.
            if (myName.compareTo(other) < 0) {
                client.requestConnection(myName, endpointId, lifecycle)
                    .addOnFailureListener(e -> status("warn", "Verbindungsanfrage: " + describe(e)));
            }
        }

        @Override
        public void onEndpointLost(String endpointId) {
        }
    };

    private final ConnectionLifecycleCallback lifecycle = new ConnectionLifecycleCallback() {
        @Override
        public void onConnectionInitiated(String endpointId, ConnectionInfo info) {
            if (peerId != null && !peerId.equals(endpointId)) {
                client.rejectConnection(endpointId);
                return;
            }
            peerName = info.getEndpointName();
            status("connecting", "Verbinde mit " + shortName(peerName) + " …");
            client.acceptConnection(endpointId, payloadCallback);
        }

        @Override
        public void onConnectionResult(String endpointId, ConnectionResolution result) {
            if (result.getStatus().isSuccess()) {
                peerId = endpointId;
                client.stopAdvertising();
                client.stopDiscovery();
                status("connected", "Verbunden mit " + shortName(peerName) + ", tausche Daten …");
                sendState(endpointId);
            } else {
                status("warn", "Verbindung nicht zustande gekommen ("
                    + ConnectionsStatusCodes.getStatusCodeString(result.getStatus().getStatusCode()) + ")");
            }
        }

        @Override
        public void onDisconnected(String endpointId) {
            if (endpointId.equals(peerId)) {
                if (!(sentAll && receivedAll)) status("error", "Verbindung abgebrochen, bitte noch einmal versuchen.");
                peerId = null;
            }
        }
    };

    private void sendState(String endpointId) {
        int total = Math.max(1, (payload.length + CHUNK - 1) / CHUNK);
        for (int i = 0; i < total; i++) {
            int from = i * CHUNK;
            int to = Math.min(payload.length, from + CHUNK);
            byte[] head = (MAGIC + "|" + i + "|" + total + "|").getBytes(StandardCharsets.UTF_8);
            byte[] frame = new byte[head.length + (to - from)];
            System.arraycopy(head, 0, frame, 0, head.length);
            System.arraycopy(payload, from, frame, head.length, to - from);
            Payload p = Payload.fromBytes(frame);
            outgoing.add(p.getId());
            client.sendPayload(endpointId, p)
                .addOnFailureListener(e -> status("error", "Senden fehlgeschlagen: " + describe(e)));
        }
    }

    private final PayloadCallback payloadCallback = new PayloadCallback() {
        @Override
        public void onPayloadReceived(String endpointId, Payload p) {
            if (p.getType() != Payload.Type.BYTES) return;
            byte[] b = p.asBytes();
            if (b == null) return;
            int bars = 0;
            int pos = -1;
            for (int i = 0; i < b.length && i < 40; i++) {
                if (b[i] == '|' && ++bars == 3) {
                    pos = i;
                    break;
                }
            }
            if (pos < 0) return;
            String[] parts = new String(b, 0, pos, StandardCharsets.UTF_8).split("\\|");
            if (parts.length != 3 || !MAGIC.equals(parts[0])) return;
            int idx;
            int total;
            try {
                idx = Integer.parseInt(parts[1]);
                total = Integer.parseInt(parts[2]);
            } catch (NumberFormatException e) {
                return;
            }
            if (total < 1 || idx < 0 || idx >= total) return;
            if (inChunks == null || inChunks.length != total) {
                inChunks = new byte[total][];
                inCount = 0;
            }
            if (inChunks[idx] == null) {
                inChunks[idx] = Arrays.copyOfRange(b, pos + 1, b.length);
                inCount++;
            }
            if (inCount == total && !receivedAll) {
                ByteArrayOutputStream all = new ByteArrayOutputStream();
                for (byte[] c : inChunks) all.write(c, 0, c.length);
                JSObject o = new JSObject();
                o.put("data", new String(all.toByteArray(), StandardCharsets.UTF_8));
                o.put("peer", peerName);
                notifyListeners("received", o);
                receivedAll = true;
                checkDone();
            }
        }

        @Override
        public void onPayloadTransferUpdate(String endpointId, PayloadTransferUpdate u) {
            long id = u.getPayloadId();
            if (!outgoing.contains(id)) return;
            int st = u.getStatus();
            if (st == PayloadTransferUpdate.Status.SUCCESS) {
                outgoing.remove(id);
                if (outgoing.isEmpty()) {
                    sentAll = true;
                    checkDone();
                }
            } else if (st == PayloadTransferUpdate.Status.FAILURE || st == PayloadTransferUpdate.Status.CANCELED) {
                outgoing.remove(id);
                status("error", "Senden abgebrochen, bitte noch einmal versuchen.");
            }
        }
    };

    private void checkDone() {
        if (!(sentAll && receivedAll)) return;
        JSObject o = new JSObject();
        o.put("peer", peerName);
        notifyListeners("finished", o);
        status("done", "Abgleich mit " + shortName(peerName) + " fertig.");
        // Kurz warten, damit die letzte Bestätigung beim anderen Handy ankommt
        main.postDelayed(this::stopAll, 2000);
    }

    private void status(String state, String msg) {
        JSObject o = new JSObject();
        o.put("state", state);
        o.put("msg", msg);
        notifyListeners("status", o);
    }

    private static String shortName(String endpointName) {
        if (endpointName == null) return "?";
        int i = endpointName.indexOf('#');
        return i > 0 ? endpointName.substring(0, i) : endpointName;
    }

    private static String describe(Exception e) {
        if (e instanceof ApiException) {
            String s = ConnectionsStatusCodes.getStatusCodeString(((ApiException) e).getStatusCode());
            if (s.contains("BLUETOOTH") || s.contains("RADIO")) return "Bluetooth und WLAN bitte einschalten (" + s + ")";
            if (s.contains("PERMISSION")) return "Berechtigung fehlt (" + s + ")";
            if (s.contains("ALREADY")) return "läuft schon (" + s + ")";
            return s;
        }
        return String.valueOf(e.getMessage());
    }
}
