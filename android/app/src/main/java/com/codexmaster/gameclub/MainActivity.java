package com.codexmaster.gameclub;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;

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

    @Override
    public void configureFlutterEngine(FlutterEngine engine) {
        super.configureFlutterEngine(engine);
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
            web.setBackgroundColor(0xff130821);
            web.setOverScrollMode(View.OVER_SCROLL_NEVER);
            web.getSettings().setJavaScriptEnabled(true);
            web.getSettings().setDomStorageEnabled(true);
            web.getSettings().setMediaPlaybackRequiresUserGesture(false);
            web.getSettings().setAllowFileAccess(false);
            web.getSettings().setAllowContentAccess(false);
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
                    } else {
                        switch (file) {
                            case "index.html": mime = "text/html"; break;
                            case "style.css": mime = "text/css"; break;
                            case "translations.js":
                            case "app.js": mime = "text/javascript"; break;
                            case "feature.webp":
                            case "splash-stage.webp":
                            case "tiles.webp": mime = "image/webp"; break;
                            case "dragon-tiger.png":
                            case "shortcut-icons.png": mime = "image/png"; break;
                            case "login-stage.jpg":
                            case "dt-stage.jpg":
                            case "avatars.jpg": mime = "image/jpeg"; break;
                            case "background.mp3": mime = "audio/mpeg"; break;
                            default: return empty();
                        }
                    }
                    try {
                        String asset = FlutterInjector.instance().flutterLoader().getLookupKeyForAsset(file);
                        return new WebResourceResponse(mime, mime.startsWith("image/") ? null : "UTF-8",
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
        if (arcade != null) arcade.web.onResume();
    }
}
