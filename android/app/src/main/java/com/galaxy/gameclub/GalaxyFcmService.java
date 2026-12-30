package com.galaxy.gameclub;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.app.NotificationCompat;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import org.json.JSONObject;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Map;

public final class GalaxyFcmService extends FirebaseMessagingService {
    public static final String CHANNEL_ID = "galaxy_updates";
    public static final String EXTRA_OPEN_URL = "open_url";
    private static final String REGISTER_API = "https://galexy.zutech.online/api/push/register";

    public static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm == null || nm.getNotificationChannel(CHANNEL_ID) != null) return;
                NotificationChannel ch = new NotificationChannel(
                        CHANNEL_ID,
                        "Galaxy Club Updates",
                        NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription("App updates, bonuses and important announcements");
                ch.enableVibration(true);
                nm.createNotificationChannel(ch);
            } catch (Throwable ignored) {}
        }
    }

    public static void sendTokenToServer(final Context ctx, final String token) {
        if (token == null || token.trim().length() < 20) return;
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                String devId = "";
                try {
                    devId = Settings.Secure.getString(ctx.getContentResolver(), Settings.Secure.ANDROID_ID);
                } catch (Throwable ignored) {}
                String appVer = "";
                try {
                    appVer = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0).versionName;
                } catch (Throwable ignored) {}
                c = (HttpURLConnection) new URL(REGISTER_API).openConnection();
                c.setRequestMethod("POST");
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                JSONObject j = new JSONObject();
                j.put("token", token.trim());
                j.put("device_id", devId == null ? "" : devId);
                j.put("app_version", appVer == null ? "" : appVer);
                byte[] b = j.toString().getBytes(StandardCharsets.UTF_8);
                try (OutputStream os = c.getOutputStream()) {
                    os.write(b);
                }
                c.getResponseCode();
            } catch (Throwable ignored) {
            } finally {
                if (c != null) c.disconnect();
            }
        }).start();
    }

    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);
        sendTokenToServer(this, token);
    }

    @Override
    public void onMessageReceived(RemoteMessage msg) {
        super.onMessageReceived(msg);
        ensureChannel(this);
        Map<String, String> data = msg.getData();
        String title = msg.getNotification() != null ? msg.getNotification().getTitle() : null;
        String body = msg.getNotification() != null ? msg.getNotification().getBody() : null;
        if (title == null || title.isEmpty()) title = data != null ? data.get("title") : null;
        if (body == null || body.isEmpty()) body = data != null ? data.get("body") : null;
        String clickUrl = data != null ? data.get("click_url") : "";
        if (title == null || title.isEmpty()) title = "Galaxy Club";
        if (body == null || body.isEmpty()) return;

        Intent tapIntent;
        if (clickUrl != null && (clickUrl.startsWith("https://") || clickUrl.startsWith("http://"))) {
            tapIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(clickUrl));
            tapIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        } else {
            tapIntent = new Intent(this, MainActivity.class);
            tapIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            if (clickUrl != null && !clickUrl.isEmpty()) {
                tapIntent.putExtra(EXTRA_OPEN_URL, clickUrl);
            }
        }
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        int nid = (int) (System.currentTimeMillis() & 0x7fffffff);
        PendingIntent pi = PendingIntent.getActivity(this, nid, tapIntent, flags);

        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pi);

        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(nid, b.build());
        } catch (Throwable ignored) {}
    }
}
