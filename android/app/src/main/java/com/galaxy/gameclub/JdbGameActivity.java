package com.galaxy.gameclub;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

public final class JdbGameActivity extends Activity {
    public static final String EXTRA_URL = "jdb_url";
    public static final String EXTRA_NAME = "jdb_name";
    public static final String EXTRA_GTYPE = "jdb_gtype";
    public static final String EXTRA_MTYPE = "jdb_mtype";
    public static final String EXTRA_ORIENTATION = "jdb_orientation";

    private static final String PREFS = "jdb_orient_cache";
    private static final String ORIENT_API = "https://galexy.zutech.online/api/jdb/orientation";

    private WebView web;
    private View splashOverlay;
    private boolean splashDismissed = false;
    private int gtype = -1;
    private int mtype = 0;
    private String appliedOrientation = "";
    private boolean finished = false;

    private static final String ORIENT_WATCH_JS =
        "(function(){"
        + "try{"
        + "  var vp=document.querySelector('meta[name=\"viewport\"]');"
        + "  if(vp){var c=vp.getAttribute('content')||'';if(c.indexOf('viewport-fit')<0)vp.setAttribute('content',c+(c?',':'')+'viewport-fit=cover');}"
        + "  else if(document.head){var m=document.createElement('meta');m.name='viewport';m.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';document.head.appendChild(m);}"
        + "  if(!document.getElementById('__cxg_fit_css')&&document.head){"
        + "    var st=document.createElement('style');st.id='__cxg_fit_css';"
        + "    st.textContent='html,body{margin:0!important;padding:0!important;width:100%!important;height:100%!important;min-height:100vh!important;background:#120624!important;overflow:hidden!important;}';"
        + "    document.head.appendChild(st);"
        + "  }"
        + "  function centerFit(){"
        + "    try{window.dispatchEvent(new Event('resize'));}catch(e){}"
        + "    try{"
        + "      var ih=window.innerHeight||0,iw=window.innerWidth||0;"
        + "      if(ih<=0||iw<=0)return;"
        + "      var sels=['#gameContainer','#game-container','#Cocos2dGameContainer','#GameCanvas','#app','#root','body > div:first-child','canvas'];"
        + "      for(var i=0;i<sels.length;i++){"
        + "        var el=document.querySelector(sels[i]);"
        + "        if(!el)continue;"
        + "        var r=el.getBoundingClientRect();"
        + "        if(r.width>=iw*0.85&&r.height>ih*0.45&&r.height<ih*0.95&&Math.abs(r.top)<20){"
        + "          var gap=Math.round((ih-r.height)/2);"
        + "          if(gap>12){"
        + "            var scaleY=ih/r.height;"
        + "            if(scaleY>1&&scaleY<=1.18){el.style.transformOrigin='top center';el.style.transform='scale('+scaleY.toFixed(3)+')';}"
        + "            else{el.style.position='fixed';el.style.top='50%';el.style.left='50%';el.style.transform='translate(-50%,-50%)';}"
        + "            break;"
        + "          }"
        + "        }"
        + "      }"
        + "    }catch(e){}"
        + "  }"
        + "  setTimeout(centerFit,600);setTimeout(centerFit,1500);setTimeout(centerFit,3000);"
        + "}catch(e){}"
        + "if(window.__cxgOriDone)return;"
        + "if(window.__cxgOriWatch){if(window.__cxgOriScan)window.__cxgOriScan();return;}"
        + "window.__cxgOriWatch=1;"
        + "var tries=0;"
        + "function pick(mode){if(window.__cxgOriDone===mode)return;window.__cxgOriDone=mode;try{window.GalaxyOrient&&window.GalaxyOrient.setOrientation(mode);}catch(e){}}"
        + "function checkDoc(d){"
        + "  if(!d)return '';"
        + "  try{"
        + "    var m=d.querySelector('meta[name=\"screen-orientation\"],meta[name=\"x5-orientation\"],meta[name=\"orientation\"]');"
        + "    if(m){var mv=(m.getAttribute('content')||'').toLowerCase();if(mv.indexOf('portrait')>=0)return 'portrait';if(mv.indexOf('landscape')>=0)return 'landscape';}"
        + "    var txt=(d.body&&d.body.innerText||'').replace(/\\s+/g,' ').toLowerCase();"
        + "    if(txt){"
        + "      if(/rotate.{0,40}portrait|switch.{0,25}portrait|turn.{0,30}portrait|portrait mode to play|hold.{0,25}portrait|use.{0,20}portrait/.test(txt))return 'portrait';"
        + "      if(/rotate.{0,40}landscape|switch.{0,25}landscape|turn.{0,30}landscape|landscape mode to play|hold.{0,25}landscape|use.{0,20}landscape/.test(txt))return 'landscape';"
        + "    }"
        + "  }catch(e){}"
        + "  return '';"
        + "}"
        + "function scan(){"
        + "  tries++;"
        + "  var res=checkDoc(document);"
        + "  if(!res){"
        + "    var fs=document.querySelectorAll('iframe');"
        + "    for(var i=0;i<fs.length;i++){try{res=checkDoc(fs[i].contentDocument);if(res)break;}catch(e){}}"
        + "  }"
        + "  if(res){pick(res);return;}"
        + "  if(tries<120&&!window.__cxgOriDone)setTimeout(scan,400);"
        + "}"
        + "window.__cxgOriScan=function(){if(!window.__cxgOriDone){tries=0;scan();}};"
        + "try{new MutationObserver(function(){if(!window.__cxgOriDone&&tries<120)scan();}).observe(document.documentElement||document.body,{childList:true,subtree:true,characterData:true});}catch(e){}"
        + "setTimeout(scan,200);"
        + "})();";

    private void applyFullscreen() {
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
                            getWindow().setDecorFitsSystemWindows(false);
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
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyFullscreen();
    }

    private void applyOrientationMode(String mode) {
        if (mode == null) return;
        String m = mode.trim().toLowerCase();
        if ("portrait".equals(m)) {
            appliedOrientation = "portrait";
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT);
        } else if ("landscape".equals(m)) {
            appliedOrientation = "landscape";
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        }
        applyFullscreen();
    }

    private void reportOrientationToServer(final int gt, final int mt, final String mode) {
        if (gt < 0 || mt <= 0) return;
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(ORIENT_API).openConnection();
                c.setRequestMethod("POST");
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                JSONObject j = new JSONObject();
                j.put("gtype", gt);
                j.put("mtype", mt);
                j.put("orientation", mode);
                byte[] b = j.toString().getBytes(StandardCharsets.UTF_8);
                try (OutputStream os = c.getOutputStream()) {
                    os.write(b);
                }
                c.getResponseCode();
            } catch (Exception ignored) {
            } finally {
                if (c != null) c.disconnect();
            }
        }).start();
    }

    private final class OrientBridge {
        @JavascriptInterface
        public void setOrientation(String rawMode) {
            if (rawMode == null) return;
            final String mode = rawMode.trim().toLowerCase();
            if (!"portrait".equals(mode) && !"landscape".equals(mode)) return;
            if (mode.equals(appliedOrientation)) return;
            runOnUiThread(() -> {
                if (finished) return;
                applyOrientationMode(mode);
                if (gtype >= 0 && mtype > 0) {
                    getSharedPreferences(PREFS, MODE_PRIVATE)
                            .edit()
                            .putString(gtype + "_" + mtype, mode)
                            .apply();
                    reportOrientationToServer(gtype, mtype, mode);
                }
            });
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Intent intent = getIntent();
        String url = intent != null ? intent.getStringExtra(EXTRA_URL) : "";
        String name = intent != null ? intent.getStringExtra(EXTRA_NAME) : "JDB Game";
        gtype = intent != null ? intent.getIntExtra(EXTRA_GTYPE, -1) : -1;
        mtype = intent != null ? intent.getIntExtra(EXTRA_MTYPE, 0) : 0;
        String srvOri = intent != null ? intent.getStringExtra(EXTRA_ORIENTATION) : "auto";
        if (srvOri == null) srvOri = "auto";
        srvOri = srvOri.trim().toLowerCase();

        // Pick known orientation immediately (server DB first, then device cache, then Fishing default / free sensor auto)
        String key = gtype + "_" + mtype;
        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        if (!prefs.getBoolean("ori_mig_v2", false)) {
            SharedPreferences.Editor ed = prefs.edit();
            for (String pk : prefs.getAll().keySet()) {
                if (pk.startsWith("142_") || pk.startsWith("18_") || pk.startsWith("93_")) {
                    ed.remove(pk);
                }
            }
            ed.putBoolean("ori_mig_v2", true).apply();
        }
        String cachedOri = (gtype >= 0 && mtype > 0) ? prefs.getString(key, "") : "";
        String chosen = "";
        if ("portrait".equals(srvOri) || "landscape".equals(srvOri)) {
            chosen = srvOri;
            if (gtype >= 0 && mtype > 0) prefs.edit().putString(key, chosen).apply();
        } else if ("portrait".equals(cachedOri) || "landscape".equals(cachedOri)) {
            chosen = cachedOri;
        } else if (gtype == 7) {
            // Only Fishing games are guaranteed landscape; all others rotate freely & auto-lock on prompt
            chosen = "landscape";
        }

        if (!chosen.isEmpty()) {
            applyOrientationMode(chosen);
        } else {
            // Let device sensor rotate freely so every game opens the way it wants!
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR);
            applyFullscreen();
        }

        if (url == null || url.trim().isEmpty()) {
            finishWithResult();
            return;
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#120624"));
        root.setFitsSystemWindows(false);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#120624"));
        web.setFitsSystemWindows(false);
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
        web.addJavascriptInterface(new OrientBridge(), "GalaxyOrient");

        // Branded Galaxy Club loading cover (masks third-party provider logo flash smoothly)
        LinearLayout splash = new LinearLayout(this);
        splash.setOrientation(LinearLayout.VERTICAL);
        splash.setGravity(Gravity.CENTER);
        GradientDrawable splashBg = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{Color.parseColor("#1e0a3c"), Color.parseColor("#0c1438"), Color.parseColor("#071739")});
        splash.setBackground(splashBg);
        TextView brand = new TextView(this);
        brand.setText("♛ GALAXY CLUB");
        brand.setTextColor(Color.parseColor("#FACC15"));
        brand.setTextSize(26f);
        brand.setGravity(Gravity.CENTER);
        brand.setPadding(0, 0, 0, 12);
        TextView gTitle = new TextView(this);
        gTitle.setText(name == null ? "Game" : name);
        gTitle.setTextColor(Color.WHITE);
        gTitle.setTextSize(17f);
        gTitle.setGravity(Gravity.CENTER);
        gTitle.setPadding(0, 0, 0, 28);
        ProgressBar spinner = new ProgressBar(this);
        TextView sub = new TextView(this);
        sub.setText("Loading game...");
        sub.setTextColor(Color.parseColor("#CBD5E1"));
        sub.setTextSize(12f);
        sub.setGravity(Gravity.CENTER);
        sub.setPadding(0, 16, 0, 0);
        splash.addView(brand);
        splash.addView(gTitle);
        splash.addView(spinner);
        splash.addView(sub);
        splash.setClickable(true);
        splashOverlay = splash;

        final long openAt = System.currentTimeMillis();
        splash.setOnClickListener(v -> {
            if (System.currentTimeMillis() - openAt > 2500L) dismissSplash();
        });
        // Safety auto-dismiss so splash never blocks forever
        splash.postDelayed(this::dismissSplash, 8500L);

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (newProgress >= 100) applyFullscreen();
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String u) {
                applyFullscreen();
                if (view != null) {
                    view.evaluateJavascript(ORIENT_WATCH_JS, null);
                }
                // Wait ~3.2s after page load so the provider's splash logo completes behind Galaxy Club cover
                if (splashOverlay != null && !splashDismissed) {
                    splashOverlay.postDelayed(() -> dismissSplash(), 3200L);
                }
            }
        });

        root.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        root.addView(splash, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

        // Compact draggable floating Lobby pill (tap = Lobby, drag = move out of logo's way)
        Button backBtn = new Button(this);
        backBtn.setText("↩ Lobby");
        backBtn.setTextColor(Color.parseColor("#FEF08A"));
        backBtn.setTextSize(11f);
        backBtn.setAllCaps(false);
        backBtn.setMinHeight(0);
        backBtn.setMinimumHeight(0);
        backBtn.setMinWidth(0);
        backBtn.setMinimumWidth(0);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.parseColor("#B80F172A"));
        bg.setStroke(2, Color.parseColor("#FACC15"));
        bg.setCornerRadius(40f);
        backBtn.setBackground(bg);
        backBtn.setPadding(22, 10, 22, 10);
        final float[] dragState = new float[5]; // downX, downY, origX, origY, moved
        backBtn.setOnTouchListener((v, ev) -> {
            switch (ev.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    dragState[0] = ev.getRawX();
                    dragState[1] = ev.getRawY();
                    dragState[2] = v.getX();
                    dragState[3] = v.getY();
                    dragState[4] = 0f;
                    return true;
                case MotionEvent.ACTION_MOVE: {
                    float dx = ev.getRawX() - dragState[0];
                    float dy = ev.getRawY() - dragState[1];
                    if (Math.abs(dx) > 12f || Math.abs(dy) > 12f) dragState[4] = 1f;
                    if (dragState[4] > 0f) {
                        float maxX = Math.max(0f, root.getWidth() - v.getWidth());
                        float maxY = Math.max(0f, root.getHeight() - v.getHeight());
                        v.setX(Math.max(0f, Math.min(maxX, dragState[2] + dx)));
                        v.setY(Math.max(0f, Math.min(maxY, dragState[3] + dy)));
                    }
                    return true;
                }
                case MotionEvent.ACTION_UP:
                    if (dragState[4] == 0f) finishWithResult();
                    return true;
                default:
                    return false;
            }
        });
        FrameLayout.LayoutParams lpBack = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT);
        lpBack.gravity = Gravity.TOP | Gravity.START;
        lpBack.setMargins(18, 54, 0, 0);
        root.addView(backBtn, lpBack);

        setContentView(root);
        applyFullscreen();
        web.loadUrl(url);
    }

    private void dismissSplash() {
        if (splashDismissed || splashOverlay == null || finished) return;
        splashDismissed = true;
        final View v = splashOverlay;
        runOnUiThread(() -> {
            try {
                v.animate().alpha(0f).setDuration(350L).withEndAction(() -> v.setVisibility(View.GONE)).start();
            } catch (Throwable ignored) {
                v.setVisibility(View.GONE);
            }
        });
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applyFullscreen();
    }

    private void finishWithResult() {
        if (finished) return;
        finished = true;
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
        finished = true;
        if (web != null) {
            web.loadUrl("about:blank");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
