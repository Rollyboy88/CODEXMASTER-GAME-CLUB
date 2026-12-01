package com.codexmaster.gameclub;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://arcade.invalid";
    private WebView arcade;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        arcade = new WebView(this);
        arcade.setBackgroundColor(0xff130821);
        arcade.getSettings().setJavaScriptEnabled(true);
        arcade.getSettings().setDomStorageEnabled(true);
        arcade.getSettings().setAllowFileAccess(false);
        arcade.getSettings().setAllowContentAccess(false);
        arcade.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !isArcade(request);
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!isArcade(request)) return empty();
                String path = request.getUrl().getPath();
                String file = path == null || path.equals("/") ? "index.html" : path.substring(1);
                String mime;
                switch (file) {
                    case "index.html": mime = "text/html"; break;
                    case "style.css": mime = "text/css"; break;
                    case "app.js": mime = "text/javascript"; break;
                    case "feature.webp":
                    case "splash-stage.webp":
                    case "tiles.webp": mime = "image/webp"; break;
                    default: return empty();
                }
                try {
                    return new WebResourceResponse(mime, mime.startsWith("image/") ? null : "UTF-8",
                        getAssets().open("arcade/" + file));
                } catch (IOException error) {
                    return empty();
                }
            }
        });
        setContentView(arcade);
        arcade.loadUrl(ORIGIN + "/");
    }

    private static boolean isArcade(WebResourceRequest request) {
        return "https".equals(request.getUrl().getScheme())
            && "arcade.invalid".equals(request.getUrl().getHost())
            && request.getUrl().getPort() == -1;
    }

    private static WebResourceResponse empty() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null,
            new ByteArrayInputStream(new byte[0]));
    }

    @Override
    public void onBackPressed() {
        arcade.evaluateJavascript("window.closeArcadeGame && window.closeArcadeGame()", closed -> {
            if (!"true".equals(closed)) finish();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        arcade.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        arcade.onResume();
    }
}
