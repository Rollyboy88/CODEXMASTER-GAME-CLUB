package com.galaxy.gameclub;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import com.google.firebase.messaging.FirebaseMessaging;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.graphics.Color;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;

import java.io.BufferedInputStream;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import io.flutter.FlutterInjector;
import io.flutter.embedding.android.FlutterActivity;
import io.flutter.embedding.engine.FlutterEngine;
import io.flutter.plugin.common.MethodChannel;
import io.flutter.plugin.common.StandardMessageCodec;
import io.flutter.plugin.platform.PlatformView;
import io.flutter.plugin.platform.PlatformViewFactory;

public final class MainActivity extends FlutterActivity {
    private static final String HOST = "arcade.invalid";
    private static final String API_HOST = "galexy.zutech.online";
    private static final String PAY_HOST = "zutech.online";
    private static final int REQ_PAYMENT = 9021;
    private static final int REQ_JDB = 9022;
    private static final Uri BUILDS_URL = Uri.parse("https://github.com/Rollyboy88/CODEXMASTER-GAME-CLUB/actions");
    private static final Uri SUPPORT_URL = Uri.parse("https://galexy.zutech.online/");
    private ArcadeView arcade;
    private TextToSpeech tts;
    private volatile boolean ttsReady;
    private volatile File pendingInstallApk;
    private final ExecutorService dlExecutor = Executors.newSingleThreadExecutor();

    private void applyEdgeToEdgeFullscreen() {
        try {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            if (Build.VERSION.SDK_INT >= 21) {
                getWindow().setStatusBarColor(Color.TRANSPARENT);
                getWindow().setNavigationBarColor(Color.TRANSPARENT);
            }
            if (Build.VERSION.SDK_INT >= 28) {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                if (lp != null) {
                    lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                    getWindow().setAttributes(lp);
                }
            }
            final View decor = getWindow().peekDecorView();
            if (decor != null) {
                decor.post(() -> {
                    try {
                        if (Build.VERSION.SDK_INT >= 30) {
                            WindowInsetsController ctl = getWindow().getInsetsController();
                            if (ctl != null) {
                                ctl.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                                ctl.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                            }
                        } else {
                            decor.setSystemUiVisibility(
                                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
                        }
                    } catch (Throwable ignored) {}
                });
            }
        } catch (Throwable ignored) {}
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        applyEdgeToEdgeFullscreen();
        initPushNotifications();
        handlePushClickIntent(getIntent());
    }

    private void initPushNotifications() {
        try {
            GalaxyFcmService.ensureChannel(this);
            if (Build.VERSION.SDK_INT >= 33) {
                if (ContextCompat.checkSelfPermission(this, "android.permission.POST_NOTIFICATIONS")
                        != PackageManager.PERMISSION_GRANTED) {
                    ActivityCompat.requestPermissions(this, new String[]{"android.permission.POST_NOTIFICATIONS"}, 9001);
                }
            }
            FirebaseMessaging.getInstance().subscribeToTopic("all_users");
            FirebaseMessaging.getInstance().getToken().addOnSuccessListener(token -> {
                if (token != null && !token.isEmpty()) {
                    GalaxyFcmService.sendTokenToServer(getApplicationContext(), token);
                }
            });
        } catch (Throwable ignored) {}
    }

    private void handlePushClickIntent(Intent intent) {
        if (intent == null) return;
        try {
            String url = intent.getStringExtra("click_url");
            if (url == null || url.isEmpty()) url = intent.getStringExtra(GalaxyFcmService.EXTRA_OPEN_URL);
            if (url != null && (url.startsWith("https://") || url.startsWith("http://"))) {
                intent.removeExtra("click_url");
                intent.removeExtra(GalaxyFcmService.EXTRA_OPEN_URL);
                openInBrowser(Uri.parse(url));
            }
        } catch (Throwable ignored) {}
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyEdgeToEdgeFullscreen();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handlePaymentDeepLink(intent);
        handlePushClickIntent(intent);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_PAYMENT) {
            String oid = data != null ? data.getStringExtra(PaymentActivity.EXTRA_ORDER_ID) : "";
            notifyJsPaymentReturn(oid);
        } else if (requestCode == REQ_JDB) {
            runOnUiThread(() -> {
                if (arcade != null) {
                    arcade.web.evaluateJavascript("window.__onJdbGameClosed && window.__onJdbGameClosed();", null);
                }
            });
        }
    }

    private void notifyJsPaymentReturn(String oid) {
        if (arcade == null) return;
        final String safeOid = oid == null ? "" : oid.replaceAll("[^A-Za-z0-9_-]", "");
        runOnUiThread(() -> {
            if (arcade != null) {
                arcade.web.evaluateJavascript(
                    "if(window.onPaymentAppReturn){window.onPaymentAppReturn('" + safeOid + "');}",
                    null
                );
            }
        });
    }

    private void handlePaymentDeepLink(Intent intent) {
        if (intent == null || arcade == null) return;
        Uri data = intent.getData();
        if (data == null || !"galaxyclub".equalsIgnoreCase(data.getScheme())) return;
        String oid = data.getQueryParameter("order_id");
        if (oid == null || oid.isEmpty()) oid = data.getQueryParameter("orderid");
        notifyJsPaymentReturn(oid);
    }

    @Override
    public void configureFlutterEngine(FlutterEngine engine) {
        super.configureFlutterEngine(engine);
        initDealerVoice();
        engine.getPlatformViewsController().getRegistry().registerViewFactory(
            "galaxy/arcade-view", new PlatformViewFactory(StandardMessageCodec.INSTANCE) {
                @Override
                public PlatformView create(Context context, int viewId, Object args) {
                    arcade = new ArcadeView(context);
                    return arcade;
                }
            });
        new MethodChannel(engine.getDartExecutor().getBinaryMessenger(), "galaxy/arcade")
            .setMethodCallHandler((call, result) -> {
                if (!call.method.equals("closeGame")) {
                    result.notImplemented();
                } else if (arcade == null) {
                    result.success(false);
                } else {
                    arcade.web.evaluateJavascript(
                        "Boolean(window.closeArcadeGame && window.closeArcadeGame())",
                        closed -> result.success("true".equals(closed)));
                }
            });
    }

    private void openInBrowser(Uri url) {
        Intent browser = new Intent(Intent.ACTION_VIEW, url);
        browser.addCategory(Intent.CATEGORY_BROWSABLE);
        try {
            startActivity(browser.setPackage("com.android.chrome"));
        } catch (ActivityNotFoundException noChrome) {
            try {
                startActivity(browser.setPackage(null));
            } catch (ActivityNotFoundException noBrowser) {
                android.widget.Toast.makeText(this, "No browser available", android.widget.Toast.LENGTH_SHORT).show();
            }
        }
    }

    private static boolean isArcade(WebResourceRequest request) {
        return "https".equals(request.getUrl().getScheme())
            && HOST.equals(request.getUrl().getHost()) && request.getUrl().getPort() == -1;
    }

    private static boolean isApiHost(WebResourceRequest request) {
        String h = request.getUrl().getHost();
        if (!"https".equals(request.getUrl().getScheme()) || h == null) return false;
        String hl = h.toLowerCase(Locale.ROOT);
        return API_HOST.equalsIgnoreCase(hl)
                || hl.endsWith(".cnwzhy.com") || hl.equals("cnwzhy.com")
                || hl.endsWith(".jdb711.com") || hl.equals("jdb711.com")
                || hl.endsWith(".jlfafafa3.com") || hl.equals("jlfafafa3.com")
                || hl.endsWith(".jiligames.com") || hl.equals("jiligames.com")
                || hl.endsWith(".huuykk865s.com") || hl.equals("huuykk865s.com")
                || hl.endsWith(".nqaqwty9.com") || hl.equals("nqaqwty9.com")
                || hl.endsWith(".richjourney888.com") || hl.equals("richjourney888.com")
                || hl.equals("api.qrserver.com");
    }

    private static WebResourceResponse empty() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null,
            new ByteArrayInputStream(new byte[0]));
    }

    private static String mimeFor(String file) {
        int dot = file.lastIndexOf('.');
        if (dot < 0) return null;
        String ext = file.substring(dot + 1).toLowerCase(Locale.ROOT);
        switch (ext) {
            case "png": return "image/png";
            case "jpg":
            case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "gif": return "image/gif";
            case "svg": return "image/svg+xml";
            case "wav": return "audio/wav";
            case "mp3": return "audio/mpeg";
            case "css": return "text/css";
            case "js": return "text/javascript";
            case "json": return "application/json";
            case "html": return "text/html";
            default: return null;
        }
    }

    private File markersDir() {
        File dir = new File(getFilesDir(), "game_markers");
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    private File markerFile(String slug) {
        return new File(markersDir(), slug + ".installed");
    }

    private String sanitizeSlug(String slug) {
        if (slug == null) return "";
        return slug.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9_]", "");
    }

    private final class ArcadeView implements PlatformView {
        private final WebView web;

        ArcadeView(Context context) {
            web = new WebView(context);
            web.setKeepScreenOn(true);
            web.setBackgroundColor(0xff130821);
            web.setOverScrollMode(View.OVER_SCROLL_NEVER);
            web.getSettings().setJavaScriptEnabled(true);
            web.getSettings().setDomStorageEnabled(true);
            web.getSettings().setMediaPlaybackRequiresUserGesture(false);
            web.getSettings().setAllowFileAccess(false);
            web.getSettings().setAllowContentAccess(false);
            web.addJavascriptInterface(new TtsBridge(), "CodexTts");
            web.addJavascriptInterface(new DownloadBridge(), "CodexDownloader");
            web.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    if (isArcade(request)) return false;
                    Uri url = request.getUrl();
                    if (request.isForMainFrame() && request.hasGesture() && url != null) {
                        String host = url.getHost() == null ? "" : url.getHost().toLowerCase(Locale.ROOT);
                        String scheme = url.getScheme() == null ? "" : url.getScheme().toLowerCase(Locale.ROOT);
                        boolean allowed = SUPPORT_URL.equals(url) || BUILDS_URL.equals(url)
                                || PAY_HOST.equals(host) || host.endsWith("." + PAY_HOST)
                                || host.equals("wa.me") || host.endsWith(".whatsapp.com")
                                || host.equals("t.me") || host.endsWith(".telegram.org")
                                || host.endsWith("facebook.com") || host.endsWith("instagram.com")
                                || scheme.equals("whatsapp") || scheme.equals("tg")
                                || scheme.equals("upi") || scheme.equals("tez")
                                || scheme.equals("phonepe") || scheme.equals("paytmmp");
                        if (allowed) openInBrowser(url);
                    }
                    return true;
                }

                @Override
                public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                    // Let API & download requests hit the live server directly
                    if (isApiHost(request)) return null;
                    if (!isArcade(request)) return empty();
                    String path = request.getUrl().getPath();
                    String file = path == null || path.equals("/") ? "index.html" : path.substring(1);

                    // Serve games/<slug>/... from downloaded internal storage first (except teen_patti which is built-in)
                    if (file.matches("^games/[a-z0-9_]+/(?:[a-z0-9_]+/)*[a-zA-Z0-9_-]+\\.(?:png|jpe?g|webp|gif|svg|wav|mp3|css|js|json)$")) {
                        String mime = mimeFor(file);
                        if (mime == null) return empty();
                        boolean binary = mime.startsWith("image/") || mime.startsWith("audio/");

                        if (!file.startsWith("games/teen_patti/")) {
                            File local = new File(getFilesDir(), file);
                            try {
                                String base = getFilesDir().getCanonicalPath() + File.separator + "games" + File.separator;
                                if (local.exists() && local.isFile() && local.getCanonicalPath().startsWith(base)) {
                                    return new WebResourceResponse(mime, binary ? null : "UTF-8", new FileInputStream(local));
                                }
                            } catch (IOException ignored) {}
                            return empty();
                        }
                        try {
                            String asset = FlutterInjector.instance().flutterLoader().getLookupKeyForAsset(file);
                            return new WebResourceResponse(mime, binary ? null : "UTF-8", getAssets().open(asset));
                        } catch (IOException error) {
                            return empty();
                        }
                    }

                    String mime;
                    if (file.matches("^cards/[a-z0-9_]+\\.svg$")) {
                        mime = "image/svg+xml";
                    } else if (file.matches("^tile_thumbs/[a-z0-9_-]+\\.(?:png|jpe?g|webp|svg)$")) {
                        mime = mimeFor(file);
                        if (mime == null) return empty();
                    } else if (file.matches("^promo_assets/[a-z0-9_-]+\\.(?:png|jpe?g|webp)$")) {
                        mime = mimeFor(file);
                        if (mime == null) return empty();
                    } else {
                        switch (file) {
                            case "index.html": mime = "text/html"; break;
                            case "style.css":
                            case "lobby-royal.css": mime = "text/css"; break;
                            case "translations.js":
                            case "api-bridge.js":
                            case "app.js": mime = "text/javascript"; break;
                            case "feature.webp":
                            case "splash-stage.webp":
                            case "tiles-pack2.webp":
                            case "tiles-pack3.webp":
                            case "tiles.webp": mime = "image/webp"; break;
                            case "shortcut-icons.png": mime = "image/png"; break;
                            case "login-stage.jpg":
                            case "avatars.jpg": mime = "image/jpeg"; break;
                            case "background.mp3":
                            case "game-bgm.mp3":
                            case "coins-drop.mp3": mime = "audio/mpeg"; break;
                            default: return empty();
                        }
                    }
                    try {
                        String asset = FlutterInjector.instance().flutterLoader().getLookupKeyForAsset(file);
                        boolean binary = mime.startsWith("image/") || mime.startsWith("audio/");
                        return new WebResourceResponse(mime, binary ? null : "UTF-8", getAssets().open(asset));
                    } catch (IOException error) {
                        return empty();
                    }
                }
            });
            web.loadUrl("https://" + HOST + "/");
        }

        @Override
        public View getView() {
            return web;
        }

        @Override
        public void dispose() {
            if (arcade == this) arcade = null;
            web.destroy();
        }
    }

    private void emitProgress(String slug, int percent, long done, long total) {
        if (arcade == null) return;
        String js = "window.__onGameDownloadProgress && window.__onGameDownloadProgress("
            + quoteJs(slug) + "," + percent + "," + done + "," + total + ")";
        runOnUiThread(() -> { if (arcade != null) arcade.web.evaluateJavascript(js, null); });
    }

    private void emitDone(String slug, boolean ok, String err) {
        if (arcade == null) return;
        String js = "window.__onGameDownloadDone && window.__onGameDownloadDone("
            + quoteJs(slug) + "," + ok + "," + quoteJs(err == null ? "" : err) + ")";
        runOnUiThread(() -> { if (arcade != null) arcade.web.evaluateJavascript(js, null); });
    }

    private static String quoteJs(String s) {
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", " ").replace("\r", " ") + "\"";
    }

    private static String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) sb.append(String.format(Locale.ROOT, "%02x", b));
        return sb.toString();
    }

    private final class DownloadBridge {
        @JavascriptInterface
        public boolean isDownloaded(String rawSlug) {
            String slug = sanitizeSlug(rawSlug);
            if ("teen_patti".equals(slug)) return true;
            if (slug.isEmpty()) return false;
            return markerFile(slug).exists() && new File(getFilesDir(), "games/" + slug).isDirectory();
        }

        @JavascriptInterface
        public String getInstalledHash(String rawSlug) {
            String slug = sanitizeSlug(rawSlug);
            if (slug.isEmpty()) return "";
            File m = markerFile(slug);
            if (!m.exists()) return "";
            try (FileInputStream fi = new FileInputStream(m)) {
                byte[] buf = new byte[128];
                int n = fi.read(buf);
                return n > 0 ? new String(buf, 0, n, "UTF-8").trim() : "";
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public int getVersionCode() {
            try {
                PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                if (Build.VERSION.SDK_INT >= 28) return (int) pi.getLongVersionCode();
                return pi.versionCode;
            } catch (Exception e) {
                return 0;
            }
        }

        @JavascriptInterface
        public String getVersionName() {
            try {
                PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                return pi.versionName == null ? "" : pi.versionName;
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void downloadAndInstallApk(String rawUrl) {
            final String targetUrl = (rawUrl == null || rawUrl.trim().isEmpty())
                    ? ("https://" + API_HOST + "/downloads/Galaxy-Club.apk")
                    : rawUrl.trim();
            dlExecutor.execute(() -> {
                HttpURLConnection conn = null;
                File updDir = new File(getCacheDir(), "update");
                if (!updDir.exists()) updDir.mkdirs();
                File apkFile = new File(updDir, "Galaxy-Club.apk");
                File tmpFile = new File(updDir, "Galaxy-Club.apk.tmp");
                try {
                    URL url = new URL(targetUrl);
                    if (!"https".equalsIgnoreCase(url.getProtocol())) {
                        emitApkDone(false, "HTTPS required for update");
                        return;
                    }
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(120000);
                    conn.setInstanceFollowRedirects(true);
                    int code = conn.getResponseCode();
                    if (code != HttpURLConnection.HTTP_OK) {
                        emitApkDone(false, "Server returned HTTP " + code);
                        return;
                    }
                    long total = conn.getContentLengthLong();
                    long done = 0;
                    int lastPct = -1;
                    try (InputStream in = new BufferedInputStream(conn.getInputStream());
                         FileOutputStream out = new FileOutputStream(tmpFile)) {
                        byte[] buf = new byte[32768];
                        int n;
                        while ((n = in.read(buf)) != -1) {
                            out.write(buf, 0, n);
                            done += n;
                            if (total > 0) {
                                int pct = (int) Math.min(100, (done * 100L) / total);
                                if (pct != lastPct) {
                                    lastPct = pct;
                                    emitApkProgress(pct, done, total);
                                }
                            }
                        }
                    }
                    if (tmpFile.length() < 5000000L) {
                        tmpFile.delete();
                        emitApkDone(false, "Downloaded APK incomplete");
                        return;
                    }
                    if (apkFile.exists()) apkFile.delete();
                    if (!tmpFile.renameTo(apkFile)) {
                        emitApkDone(false, "Could not finalize APK file");
                        return;
                    }
                    emitApkProgress(100, apkFile.length(), apkFile.length());
                    launchApkInstaller(apkFile);
                } catch (Exception e) {
                    if (tmpFile.exists()) tmpFile.delete();
                    emitApkDone(false, "Update failed: " + e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
            });
        }

        @JavascriptInterface
        public String getDownloadedGames() {
            JSONArray arr = new JSONArray();
            arr.put("teen_patti");
            File[] files = markersDir().listFiles();
            if (files != null) {
                for (File f : files) {
                    String n = f.getName();
                    if (n.endsWith(".installed")) arr.put(n.substring(0, n.length() - 10));
                }
            }
            return arr.toString();
        }

        @JavascriptInterface
        public void clearUpdateCache() {
            pendingInstallApk = null;
            try {
                File updDir = new File(getCacheDir(), "update");
                if (updDir.exists()) {
                    File[] fs = updDir.listFiles();
                    if (fs != null) for (File f : fs) f.delete();
                }
            } catch (Exception ignored) {}
        }

        @JavascriptInterface
        public void openJdbGame(String urlStr, String name) {
            openJdbGameEx(urlStr, name, -1, 0, "auto");
        }

        @JavascriptInterface
        public void openJdbGameEx(String urlStr, String name, int gtype, int mtype, String orientation) {
            if (urlStr == null || urlStr.isEmpty()) return;
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(MainActivity.this, JdbGameActivity.class);
                    i.putExtra(JdbGameActivity.EXTRA_URL, urlStr);
                    i.putExtra(JdbGameActivity.EXTRA_NAME, name == null ? "JDB Game" : name);
                    i.putExtra(JdbGameActivity.EXTRA_GTYPE, gtype);
                    i.putExtra(JdbGameActivity.EXTRA_MTYPE, mtype);
                    i.putExtra(JdbGameActivity.EXTRA_ORIENTATION, orientation == null ? "auto" : orientation);
                    startActivityForResult(i, REQ_JDB);
                } catch (Exception e) {
                    try { openInBrowser(Uri.parse(urlStr)); } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public void openPayment(String urlStr, String orderId) {
            if (urlStr == null || urlStr.isEmpty()) return;
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(MainActivity.this, PaymentActivity.class);
                    i.putExtra(PaymentActivity.EXTRA_URL, urlStr);
                    i.putExtra(PaymentActivity.EXTRA_ORDER_ID, orderId == null ? "" : orderId);
                    startActivityForResult(i, REQ_PAYMENT);
                } catch (Exception e) {
                    try { openInBrowser(Uri.parse(urlStr)); } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public void openExternal(String urlStr) {
            if (urlStr == null || urlStr.isEmpty()) return;
            runOnUiThread(() -> {
                try {
                    Uri u = Uri.parse(urlStr);
                    String scheme = u.getScheme();
                    if ("https".equalsIgnoreCase(scheme) || "upi".equalsIgnoreCase(scheme)) {
                        openInBrowser(u);
                    }
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void shareTo(String platform, String text, String urlStr) {
            final String plat = platform == null ? "" : platform.trim().toLowerCase(Locale.ROOT);
            final String msg = (text == null ? "" : text).trim();
            final String link = (urlStr == null ? "" : urlStr).trim();
            final String full = link.isEmpty() ? msg : (msg.contains(link) ? msg : (msg + "\n" + link));
            runOnUiThread(() -> {
                try {
                    try {
                        ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                        if (cm != null && !full.isEmpty()) {
                            cm.setPrimaryClip(ClipData.newPlainText("Galaxy Club Invite", full));
                        }
                    } catch (Exception ignored) {}

                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    send.putExtra(Intent.EXTRA_TEXT, full);

                    if ("whatsapp".equals(plat)) {
                        try {
                            send.setPackage("com.whatsapp");
                            startActivity(send);
                            return;
                        } catch (Exception e1) {
                            try {
                                send.setPackage("com.whatsapp.w4b");
                                startActivity(send);
                                return;
                            } catch (Exception e2) {
                                openInBrowser(Uri.parse("https://wa.me/?text=" + Uri.encode(full)));
                                return;
                            }
                        }
                    } else if ("telegram".equals(plat)) {
                        try {
                            send.setPackage("org.telegram.messenger");
                            startActivity(send);
                            return;
                        } catch (Exception e1) {
                            openInBrowser(Uri.parse("https://t.me/share/url?url=" + Uri.encode(link) + "&text=" + Uri.encode(msg)));
                            return;
                        }
                    } else if ("facebook".equals(plat)) {
                        try {
                            openInBrowser(Uri.parse("https://www.facebook.com/sharer/sharer.php?u=" + Uri.encode(link.isEmpty() ? "https://galexy.zutech.online/" : link)));
                            return;
                        } catch (Exception e1) {
                            send.setPackage("com.facebook.katana");
                            startActivity(send);
                            return;
                        }
                    } else if ("instagram".equals(plat)) {
                        try {
                            Intent ig = getPackageManager().getLaunchIntentForPackage("com.instagram.android");
                            if (ig != null) { startActivity(ig); return; }
                        } catch (Exception ignored) {}
                        startActivity(Intent.createChooser(send, "Share via Instagram"));
                        return;
                    }
                    startActivity(Intent.createChooser(send, "Share Galaxy Club"));
                } catch (Exception ignored) {
                    try {
                        Intent fallback = new Intent(Intent.ACTION_SEND);
                        fallback.setType("text/plain");
                        fallback.putExtra(Intent.EXTRA_TEXT, full);
                        startActivity(Intent.createChooser(fallback, "Share Galaxy Club"));
                    } catch (Exception ignored2) {}
                }
            });
        }

        @JavascriptInterface
        public void deleteGame(String rawSlug) {
            String slug = sanitizeSlug(rawSlug);
            if (slug.isEmpty() || "teen_patti".equals(slug)) return;
            File m = markerFile(slug);
            if (m.exists()) m.delete();
            deleteRecursive(new File(getFilesDir(), "games/" + slug));
        }

        @JavascriptInterface
        public void downloadGame(String rawSlug, String urlStr, String expectedSha256) {
            String slug = sanitizeSlug(rawSlug);
            if (slug.isEmpty() || "teen_patti".equals(slug)) {
                emitDone(slug, true, "");
                return;
            }
            dlExecutor.execute(() -> {
                File tmpZip = new File(getCacheDir(), slug + ".zip.tmp");
                HttpURLConnection conn = null;
                try {
                    URL url = new URL(urlStr);
                    if (!"https".equalsIgnoreCase(url.getProtocol()) || !API_HOST.equalsIgnoreCase(url.getHost())) {
                        emitDone(slug, false, "Blocked download host");
                        return;
                    }
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(60000);
                    conn.setInstanceFollowRedirects(true);
                    int code = conn.getResponseCode();
                    if (code != HttpURLConnection.HTTP_OK) {
                        emitDone(slug, false, "HTTP " + code);
                        return;
                    }
                    long total = conn.getContentLengthLong();
                    MessageDigest md = MessageDigest.getInstance("SHA-256");
                    try (InputStream in = new BufferedInputStream(conn.getInputStream());
                         FileOutputStream out = new FileOutputStream(tmpZip)) {
                        byte[] buf = new byte[16384];
                        long done = 0;
                        int lastPct = -1;
                        int n;
                        while ((n = in.read(buf)) != -1) {
                            out.write(buf, 0, n);
                            md.update(buf, 0, n);
                            done += n;
                            if (total > 0) {
                                int pct = (int) Math.min(99, (done * 100L) / total);
                                if (pct != lastPct) {
                                    lastPct = pct;
                                    emitProgress(slug, pct, done, total);
                                }
                            }
                        }
                    }
                    if (expectedSha256 != null && !expectedSha256.isEmpty()) {
                        String actual = bytesToHex(md.digest());
                        if (!expectedSha256.equalsIgnoreCase(actual)) {
                            tmpZip.delete();
                            emitDone(slug, false, "Checksum mismatch");
                            return;
                        }
                    }
                    emitProgress(slug, 100, tmpZip.length(), tmpZip.length());
                    unzipSafe(tmpZip, getFilesDir());
                    tmpZip.delete();
                    try (FileOutputStream mo = new FileOutputStream(markerFile(slug))) {
                        mo.write((expectedSha256 == null ? "ok" : expectedSha256).getBytes("UTF-8"));
                    }
                    emitDone(slug, true, "");
                } catch (Exception e) {
                    if (tmpZip.exists()) tmpZip.delete();
                    emitDone(slug, false, e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
            });
        }
    }

    private static void unzipSafe(File zipFile, File targetDir) throws IOException {
        String targetCanonical = targetDir.getCanonicalPath() + File.separator;
        try (ZipInputStream zis = new ZipInputStream(new BufferedInputStream(new FileInputStream(zipFile)))) {
            ZipEntry entry;
            byte[] buf = new byte[16384];
            while ((entry = zis.getNextEntry()) != null) {
                File outFile = new File(targetDir, entry.getName());
                String outCanonical = outFile.getCanonicalPath();
                if (!outCanonical.startsWith(targetCanonical)) {
                    throw new SecurityException("Blocked zip-slip entry: " + entry.getName());
                }
                if (entry.isDirectory()) {
                    if (!outFile.exists()) outFile.mkdirs();
                } else {
                    File parent = outFile.getParentFile();
                    if (parent != null && !parent.exists()) parent.mkdirs();
                    try (FileOutputStream fos = new FileOutputStream(outFile)) {
                        int n;
                        while ((n = zis.read(buf)) != -1) fos.write(buf, 0, n);
                    }
                }
                zis.closeEntry();
            }
        }
    }

    private static void deleteRecursive(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] kids = f.listFiles();
            if (kids != null) for (File k : kids) deleteRecursive(k);
        }
        f.delete();
    }

    private void emitApkProgress(int pct, long done, long total) {
        if (arcade == null) return;
        String js = "window.__onApkUpdateProgress && window.__onApkUpdateProgress(" + pct + "," + done + "," + total + ")";
        runOnUiThread(() -> { if (arcade != null) arcade.web.evaluateJavascript(js, null); });
    }

    private void emitApkDone(boolean ok, String err) {
        if (arcade == null) return;
        String js = "window.__onApkUpdateDone && window.__onApkUpdateDone(" + ok + "," + quoteJs(err == null ? "" : err) + ")";
        runOnUiThread(() -> { if (arcade != null) arcade.web.evaluateJavascript(js, null); });
    }

    private void launchApkInstaller(File apkFile) {
        runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                    pendingInstallApk = apkFile;
                    Intent perm = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:" + getPackageName()));
                    startActivity(perm);
                    emitApkDone(true, "PERMISSION_NEEDED");
                    return;
                }
                Uri uri = FileProvider.getUriForFile(MainActivity.this,
                        getPackageName() + ".fileprovider", apkFile);
                Intent install = new Intent(Intent.ACTION_VIEW);
                install.setDataAndType(uri, "application/vnd.android.package-archive");
                install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivity(install);
                emitApkDone(true, "INSTALLER_OPENED");
            } catch (Exception e) {
                emitApkDone(false, "Installer error: " + e.getMessage());
            }
        });
    }

    @Override
    protected void onPause() {
        if (arcade != null) arcade.web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (pendingInstallApk != null && pendingInstallApk.exists()) {
            if (Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls()) {
                File f = pendingInstallApk;
                pendingInstallApk = null;
                boolean isNewer = true;
                try {
                    PackageInfo pkgInfo = getPackageManager().getPackageArchiveInfo(f.getAbsolutePath(), 0);
                    PackageInfo curInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
                    if (pkgInfo != null && curInfo != null) {
                        long archCode = Build.VERSION.SDK_INT >= 28 ? pkgInfo.getLongVersionCode() : pkgInfo.versionCode;
                        long curCode = Build.VERSION.SDK_INT >= 28 ? curInfo.getLongVersionCode() : curInfo.versionCode;
                        if (archCode <= curCode) isNewer = false;
                    }
                } catch (Exception ignored) {}
                if (isNewer) {
                    launchApkInstaller(f);
                } else {
                    try { f.delete(); } catch (Exception ignored) {}
                }
            }
        }
        applyEdgeToEdgeFullscreen();
        if (arcade != null) arcade.web.onResume();
    }

    @Override
    protected void onDestroy() {
        dlExecutor.shutdownNow();
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        ttsReady = false;
        super.onDestroy();
    }

    private void initDealerVoice() {
        if (tts != null) return;
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS || tts == null) return;
            tts.setLanguage(Locale.US);
            tts.setSpeechRate(1.02f);
            tts.setPitch(1.22f);
            try {
                Set<Voice> voices = tts.getVoices();
                if (voices != null) {
                    Voice best = null;
                    for (Voice v : voices) {
                        if (v.getLocale() == null || !"en".equals(v.getLocale().getLanguage())) continue;
                        String vn = v.getName().toLowerCase(Locale.ROOT);
                        if (vn.contains("female") || vn.contains("x-sfg") || vn.contains("x-tpf")
                                || vn.contains("x-end") || vn.contains("x-gba") || vn.contains("x-gbc")
                                || vn.contains("veena") || vn.contains("lekha")) {
                            best = v;
                            break;
                        }
                    }
                    if (best != null) tts.setVoice(best);
                }
            } catch (Exception ignored) {}
            ttsReady = true;
        });
    }

    private final class TtsBridge {
        @JavascriptInterface
        public void speak(String text, boolean flush) {
            if (!ttsReady || tts == null || text == null || text.isEmpty()) return;
            runOnUiThread(() -> {
                if (tts != null) {
                    tts.speak(text, flush ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null,
                        "dt-" + System.nanoTime());
                }
            });
        }

        @JavascriptInterface
        public void stop() {
            if (tts == null) return;
            runOnUiThread(() -> { if (tts != null) tts.stop(); });
        }

        @JavascriptInterface
        public void setPortrait(boolean portrait) {
            runOnUiThread(() -> setRequestedOrientation(
                portrait ? ActivityInfo.SCREEN_ORIENTATION_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
            ));
        }
    }
}
