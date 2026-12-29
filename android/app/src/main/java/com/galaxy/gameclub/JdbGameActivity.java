package com.galaxy.gameclub;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.Toast;

public final class JdbGameActivity extends Activity {
    public static final String EXTRA_URL = "jdb_url";
    public static final String EXTRA_NAME = "jdb_name";

    private WebView web;
    private ProgressBar loader;
    private boolean lockedPortrait = false;
    private boolean manualOrientation = false;

    private void applyFullscreen() {
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    private Button makePillButton(String text, int strokeColor) {
        Button b = new Button(this);
        b.setText(text);
        b.setTextColor(Color.parseColor("#FEF08A"));
        b.setTextSize(12f);
        b.setAllCaps(false);
        b.setMinHeight(0);
        b.setMinimumHeight(0);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.parseColor("#CC0F172A"));
        bg.setStroke(3, strokeColor);
        bg.setCornerRadius(40f);
        b.setBackground(bg);
        b.setPadding(26, 12, 26, 12);
        return b;
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Allow both portrait and landscape JDB games automatically via sensor
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR);
        applyFullscreen();

        String url = getIntent() != null ? getIntent().getStringExtra(EXTRA_URL) : "";
        String name = getIntent() != null ? getIntent().getStringExtra(EXTRA_NAME) : "JDB Game";
        if (url == null || url.trim().isEmpty()) {
            finishWithResult();
            return;
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);

        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setLoadWithOverviewMode(true);
        ws.setUseWideViewPort(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setJavaScriptCanOpenWindowsAutomatically(true);
        if (Build.VERSION.SDK_INT >= 21) {
            ws.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        }
        CookieManager.getInstance().setAcceptCookie(true);

        loader = new ProgressBar(this);
        FrameLayout.LayoutParams lpLoad = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT);
        lpLoad.gravity = Gravity.CENTER;

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (newProgress >= 85) loader.setVisibility(View.GONE);
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String u) {
                loader.setVisibility(View.GONE);
            }
        });

        root.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        root.addView(loader, lpLoad);

        // Floating Top Bar: Back to Lobby + Rotate toggle (works even if phone Auto-Rotate is OFF)
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);

        Button backBtn = makePillButton("↩ Lobby", Color.parseColor("#FACC15"));
        backBtn.setOnClickListener(v -> finishWithResult());
        bar.addView(backBtn);

        Button rotateBtn = makePillButton("↻ Rotate", Color.parseColor("#38BDF8"));
        LinearLayout.LayoutParams lpRot = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lpRot.setMargins(14, 0, 0, 0);
        rotateBtn.setLayoutParams(lpRot);
        rotateBtn.setOnClickListener(v -> {
            int cur = getResources().getConfiguration().orientation;
            if (!manualOrientation) {
                lockedPortrait = (cur != Configuration.ORIENTATION_PORTRAIT);
                manualOrientation = true;
            } else {
                lockedPortrait = !lockedPortrait;
            }
            setRequestedOrientation(lockedPortrait
                    ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
                    : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            Toast.makeText(this, lockedPortrait ? "Portrait mode" : "Landscape mode", Toast.LENGTH_SHORT).show();
            applyFullscreen();
        });
        bar.addView(rotateBtn);

        FrameLayout.LayoutParams lpBar = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT);
        lpBar.gravity = Gravity.TOP | Gravity.START;
        lpBar.setMargins(22, 18, 0, 0);
        root.addView(bar, lpBar);

        setContentView(root);
        Toast.makeText(this, "Opening " + (name == null ? "JDB Game" : name) + "...", Toast.LENGTH_SHORT).show();
        web.loadUrl(url);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applyFullscreen();
    }

    private void finishWithResult() {
        Intent data = new Intent();
        data.putExtra("jdb_closed", true);
        setResult(RESULT_OK, data);
        finish();
    }

    @Override
    public void onBackPressed() {
        finishWithResult();
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        applyFullscreen();
        if (web != null) web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.loadUrl("about:blank");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
