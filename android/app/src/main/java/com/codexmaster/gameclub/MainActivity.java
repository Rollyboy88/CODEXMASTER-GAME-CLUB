package com.codexmaster.gameclub;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;
import java.util.Set;

import io.flutter.FlutterInjector;
import io.flutter.embedding.android.FlutterActivity;
import io.flutter.embedding.engine.FlutterEngine;
import io.flutter.plugin.common.MethodChannel;
import io.flutter.plugin.common.StandardMessageCodec;
import io.flutter.plugin.platform.PlatformView;
import io.flutter.plugin.platform.PlatformViewFactory;

public final class MainActivity extends FlutterActivity {
    private static final String HOST = "arcade.invalid";
    private static final Uri BUILDS_URL = Uri.parse("https://github.com/Rollyboy88/CODEXMASTER-GAME-CLUB/actions");
    private static final Uri SUPPORT_URL = Uri.parse("https://raj.lvgames.shop/");
    private ArcadeView arcade;
    private TextToSpeech tts;
    private volatile boolean ttsReady;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    @Override
    public void configureFlutterEngine(FlutterEngine engine) {
        super.configureFlutterEngine(engine);
        initDealerVoice();
        engine.getPlatformViewsController().getRegistry().registerViewFactory(
            "codexmaster/arcade-view", new PlatformViewFactory(StandardMessageCodec.INSTANCE) {
                @Override
                public PlatformView create(Context context, int viewId, Object args) {
                    arcade = new ArcadeView(context);
                    return arcade;
                }
            });
        new MethodChannel(engine.getDartExecutor().getBinaryMessenger(), "codexmaster/arcade")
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

    private static WebResourceResponse empty() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null,
            new ByteArrayInputStream(new byte[0]));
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
            web.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    if (isArcade(request)) return false;
                    Uri url = request.getUrl();
                    if (request.isForMainFrame() && request.hasGesture()
                            && (SUPPORT_URL.equals(url) || BUILDS_URL.equals(url))) {
                        openInBrowser(url);
                    }
                    return true;
                }

                @Override
                public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                    if (!isArcade(request)) return empty();
                    String path = request.getUrl().getPath();
                    String file = path == null || path.equals("/") ? "index.html" : path.substring(1);
                    String mime;
                    if (file.matches("^cards/[a-z0-9_]+\\.svg$")) {
                        mime = "image/svg+xml";
                    } else if (file.matches("^(crystal_mines|car_roulette|teen_patti|chicken_road|andar_bahar|ludo_royal)/(?:[a-z0-9_]+/)*[a-zA-Z0-9_]+\\.png$")) {
                        mime = "image/png";
                    } else if (file.matches("^(chicken_road|andar_bahar)/(?:[a-z0-9_]+/)?[a-z0-9_]+\\.gif$")) {
                        mime = "image/gif";
                    } else if (file.matches("^(chicken_road|andar_bahar)/(?:[a-z0-9_]+/)?[a-z0-9_]+\\.webp$")) {
                        mime = "image/webp";
                    } else if (file.matches("^chicken_road/[a-z0-9_]+\\.jpg$")) {
                        mime = "image/jpeg";
                    } else if (file.matches("^(chicken_road|ludo_royal)/(?:[a-z0-9_]+/)*[a-zA-Z0-9_]+\\.wav$")) {
                        mime = "audio/wav";
                    } else {
                        switch (file) {
                            case "index.html": mime = "text/html"; break;
                            case "style.css": mime = "text/css"; break;
                            case "translations.js":
                            case "app.js": mime = "text/javascript"; break;
                            case "feature.webp":
                            case "splash-stage.webp":
                            case "tiles-pack2.webp":
                            case "tiles-pack3.webp":
                            case "tiles.webp": mime = "image/webp"; break;
                            case "dragon-tiger.png":
                            case "shortcut-icons.png":
                            case "tp-icons.png":
                            case "aviator-plane.png": mime = "image/png"; break;
                            case "login-stage.jpg":
                            case "dt-stage.jpg":
                            case "tp-dealer.jpg":
                            case "avatars.jpg": mime = "image/jpeg"; break;
                            case "background.mp3":
                            case "background_bollywood.mp3":
                            case "game-bgm.mp3":
                            case "plane-crash.mp3":
                            case "bomb.mp3":
                            case "diamond.mp3":
                            case "coins-drop.mp3": mime = "audio/mpeg"; break;
                            default: return empty();
                        }
                    }
                    try {
                        String asset = FlutterInjector.instance().flutterLoader().getLookupKeyForAsset(file);
                        boolean binary = mime.startsWith("image/") || mime.startsWith("audio/");
                        return new WebResourceResponse(mime, binary ? null : "UTF-8",
                            getAssets().open(asset));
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

    @Override
    protected void onPause() {
        if (arcade != null) arcade.web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (arcade != null) arcade.web.onResume();
    }

    @Override
    protected void onDestroy() {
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
