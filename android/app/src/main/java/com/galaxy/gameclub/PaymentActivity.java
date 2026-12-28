package com.galaxy.gameclub;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Locale;

public final class PaymentActivity extends Activity {
    public static final String EXTRA_URL = "payment_url";
    public static final String EXTRA_ORDER_ID = "order_id";

    private WebView webView;
    private ProgressBar progressBar;
    private String orderId = "";
    private boolean finishedReturn = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        String url = getIntent().getStringExtra(EXTRA_URL);
        String oid = getIntent().getStringExtra(EXTRA_ORDER_ID);
        if (oid != null) orderId = oid;
        if (url == null || url.isEmpty()) {
            finishWithOrder();
            return;
        }

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#071739"));

        // Top bar
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setBackgroundColor(Color.parseColor("#0d98dc"));
        int padH = dp(12);
        int padV = dp(10);
        bar.setPadding(padH, padV + dp(4), padH, padV);

        TextView backBtn = new TextView(this);
        backBtn.setText("❮");
        backBtn.setTextColor(Color.WHITE);
        backBtn.setTextSize(19);
        backBtn.setTypeface(null, Typeface.BOLD);
        backBtn.setPadding(dp(8), dp(4), dp(14), dp(4));
        backBtn.setOnClickListener(v -> finishWithOrder());

        TextView title = new TextView(this);
        title.setText("Secure Payment");
        title.setTextColor(Color.WHITE);
        title.setTextSize(17);
        title.setTypeface(null, Typeface.BOLD);
        LinearLayout.LayoutParams tLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        title.setLayoutParams(tLp);

        TextView closeBtn = new TextView(this);
        closeBtn.setText("✕");
        closeBtn.setTextColor(Color.WHITE);
        closeBtn.setTextSize(18);
        closeBtn.setTypeface(null, Typeface.BOLD);
        closeBtn.setPadding(dp(14), dp(4), dp(8), dp(4));
        closeBtn.setOnClickListener(v -> finishWithOrder());

        bar.addView(backBtn);
        bar.addView(title);
        bar.addView(closeBtn);
        root.addView(bar, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        progressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setMax(100);
        progressBar.setVisibility(View.VISIBLE);
        root.addView(progressBar, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(3)));

        FrameLayout frame = new FrameLayout(this);
        webView = new WebView(this);
        webView.setBackgroundColor(Color.WHITE);
        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setLoadWithOverviewMode(true);
        ws.setUseWideViewPort(true);
        ws.setSupportMultipleWindows(false);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (progressBar == null) return;
                progressBar.setProgress(newProgress);
                progressBar.setVisibility(newProgress >= 100 ? View.GONE : View.VISIBLE);
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleUrl(request.getUrl());
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String urlStr) {
                return handleUrl(Uri.parse(urlStr));
            }
        });

        frame.addView(webView, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        root.addView(frame, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        setContentView(root);
        webView.loadUrl(url);
    }

    private boolean handleUrl(Uri uri) {
        if (uri == null) return false;
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
        String path = uri.getPath() == null ? "" : uri.getPath().toLowerCase(Locale.ROOT);

        // Immediately close PaymentActivity and return straight into Galaxy Club app
        if ("galaxyclub".equals(scheme)
                || (host.equals("galexy.zutech.online") && (path.contains("payment-return") || uri.getQueryParameter("deposit") != null))) {
            String qOid = uri.getQueryParameter("order_id");
            if (qOid == null || qOid.isEmpty()) qOid = uri.getQueryParameter("orderid");
            if (qOid != null && !qOid.isEmpty()) orderId = qOid;
            finishWithOrder();
            return true;
        }

        // Launch UPI / Wallet apps natively
        if ("upi".equals(scheme) || "phonepe".equals(scheme) || "tez".equals(scheme)
                || "paytmmp".equals(scheme) || "bhim".equals(scheme) || "credpay".equals(scheme)
                || "gpay".equals(scheme) || "whatsapp".equals(scheme)) {
            try {
                Intent upi = new Intent(Intent.ACTION_VIEW, uri);
                startActivity(upi);
            } catch (ActivityNotFoundException e) {
                Toast.makeText(this, "UPI app not found — scan QR or choose another app", Toast.LENGTH_SHORT).show();
            }
            return true;
        }

        if ("intent".equals(scheme)) {
            try {
                Intent intent = Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME);
                if (intent != null) {
                    if (intent.getPackage() != null && intent.getPackage().equals(getPackageName())) {
                        finishWithOrder();
                        return true;
                    }
                    try {
                        startActivity(intent);
                        return true;
                    } catch (ActivityNotFoundException nf) {
                        String fb = intent.getStringExtra("browser_fallback_url");
                        if (fb != null && !fb.isEmpty()) {
                            webView.loadUrl(fb);
                            return true;
                        }
                        Toast.makeText(this, "App not installed — scan QR instead", Toast.LENGTH_SHORT).show();
                        return true;
                    }
                }
            } catch (Exception ignored) {}
            return true;
        }

        return false;
    }

    private void finishWithOrder() {
        if (finishedReturn) return;
        finishedReturn = true;
        Intent res = new Intent();
        res.putExtra(EXTRA_ORDER_ID, orderId == null ? "" : orderId);
        setResult(RESULT_OK, res);
        finish();
    }

    @Override
    public void onBackPressed() {
        finishWithOrder();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
