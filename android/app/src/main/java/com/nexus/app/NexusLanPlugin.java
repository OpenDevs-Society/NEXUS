package com.nexus.app;

import android.content.Context;
import android.net.wifi.WifiManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * NEXUS — LAN keşfi (SSDP): masaüstündeki desktop/ssdp.cjs ile aynı protokol.
 * 239.255.255.250:1900'e M-SEARCH gönderir, özel ağ adreslerinden gelen
 * 200 OK yanıtlarından adres + ST/USN/SERVER/LOCATION toplar.
 * Sonuç yalnızca ADAY adrestir; cihazı gerçekten tanıyan yine JS probe'udur.
 * Her hata boş liste ile sonuçlanır — JS tarafı dürüstçe alt ağ süpürmesine düşer.
 */
@CapacitorPlugin(name = "NexusLan")
public class NexusLanPlugin extends Plugin {

    private static boolean isPrivateV4(String ip) {
        if (ip == null) return false;
        String[] p = ip.split("\\.");
        if (p.length != 4) return false;
        try {
            int a = Integer.parseInt(p[0]);
            int b = Integer.parseInt(p[1]);
            return a == 10 || (a == 192 && b == 168) || (a == 172 && b >= 16 && b <= 31);
        } catch (NumberFormatException e) {
            return false;
        }
    }

    @PluginMethod
    public void discover(PluginCall call) {
        Integer timeoutObj = call.getInt("timeoutMs");
        final long timeoutMs = timeoutObj == null ? 2500 : Math.max(500, Math.min(timeoutObj, 8000));
        new Thread(() -> {
            JSArray out = new JSArray();
            WifiManager.MulticastLock lock = null;
            DatagramSocket socket = null;
            try {
                Context ctx = getContext();
                if (ctx != null) {
                    WifiManager wifi = (WifiManager) ctx.getSystemService(Context.WIFI_SERVICE);
                    if (wifi != null) {
                        lock = wifi.createMulticastLock("nexus-ssdp");
                        lock.setReferenceCounted(false);
                        lock.acquire();
                    }
                }
                socket = new DatagramSocket();
                socket.setBroadcast(true);
                socket.setSoTimeout(300);
                String msg = "M-SEARCH * HTTP/1.1\r\n"
                    + "HOST: 239.255.255.250:1900\r\n"
                    + "MAN: \"ssdp:discover\"\r\n"
                    + "MX: 2\r\n"
                    + "ST: ssdp:all\r\n"
                    + "\r\n";
                byte[] bytes = msg.getBytes("UTF-8");
                InetAddress group = InetAddress.getByName("239.255.255.250");
                socket.send(new DatagramPacket(bytes, bytes.length, group, 1900));

                Map<String, JSObject> found = new HashMap<>();
                long deadline = System.currentTimeMillis() + timeoutMs;
                byte[] buf = new byte[4096];
                while (System.currentTimeMillis() < deadline) {
                    DatagramPacket packet = new DatagramPacket(buf, buf.length);
                    try {
                        socket.receive(packet);
                    } catch (java.net.SocketTimeoutException e) {
                        continue;
                    }
                    String address = packet.getAddress().getHostAddress();
                    if (!isPrivateV4(address) || found.containsKey(address)) continue;
                    String text = new String(packet.getData(), packet.getOffset(), packet.getLength(), "UTF-8");
                    String[] lines = text.split("\\r?\\n");
                    if (lines.length == 0 || !lines[0].toLowerCase(Locale.ROOT).startsWith("http/")) continue;
                    Map<String, String> h = new HashMap<>();
                    for (int i = 1; i < lines.length; i++) {
                        int colon = lines[i].indexOf(':');
                        if (colon > 0) {
                            h.put(lines[i].substring(0, colon).trim().toLowerCase(Locale.ROOT),
                                    lines[i].substring(colon + 1).trim());
                        }
                    }
                    JSObject obj = new JSObject();
                    obj.put("address", address);
                    obj.put("st", h.getOrDefault("st", h.getOrDefault("nt", "")));
                    obj.put("usn", h.getOrDefault("usn", ""));
                    obj.put("server", h.getOrDefault("server", ""));
                    obj.put("location", h.getOrDefault("location", ""));
                    found.put(address, obj);
                }
                for (JSObject o : found.values()) out.put(o);
            } catch (Exception ignored) {
                // Her hata boş liste: JS tarafı alt ağ süpürmesine düşer (dürüst yedek).
            } finally {
                try {
                    if (socket != null) socket.close();
                } catch (Exception ignored) {
                }
                try {
                    if (lock != null && lock.isHeld()) lock.release();
                } catch (Exception ignored) {
                }
            }
            JSObject result = new JSObject();
            result.put("devices", out);
            call.resolve(result);
        }).start();
    }
}
