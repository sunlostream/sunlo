package com.sunlo.app;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.ProgressBar;
import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import android.content.Intent;
import android.os.Build;
import android.app.PictureInPictureParams;
import android.util.Rational;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.drawable.Icon;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.webkit.JavascriptInterface;

public class MainActivity extends AppCompatActivity {

    private WebView webView;
    private ProgressBar progressBar;
    private static final String TARGET_URL = "https://sunlo-stg.web.app/";
    private MediaControlReceiver mediaControlReceiver;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Handle Splash Screen transition (Reset to normal theme)
        setTheme(R.style.Theme_Sunlo);
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        webView = findViewById(R.id.webview);
        progressBar = findViewById(R.id.progressBar);

        setupWebView();
        // Allow timers/media to continue in background
        webView.resumeTimers();
        webView.setKeepScreenOn(false);
        setupBackPressed();

        if (savedInstanceState == null) {
            webView.loadUrl(TARGET_URL);
        }

        // Dynamic shortcuts
        setupShortcuts();
        // Handle deep links / voice search
        maybeHandleIntent(getIntent());

        // Register Receiver for Media Controls
        mediaControlReceiver = new MediaControlReceiver();
        IntentFilter filter = new IntentFilter();
        filter.addAction(PlaybackService.ACTION_PLAY);
        filter.addAction(PlaybackService.ACTION_PAUSE);
        filter.addAction(PlaybackService.ACTION_NEXT);
        filter.addAction(PlaybackService.ACTION_PREV);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            registerReceiver(mediaControlReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(mediaControlReceiver, filter);
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (mediaControlReceiver != null) {
            unregisterReceiver(mediaControlReceiver);
        }
    }

    private void setupWebView() {
        WebSettings webSettings = webView.getSettings();
        webSettings.setJavaScriptEnabled(true);
        webSettings.setDomStorageEnabled(true);
        webSettings.setDatabaseEnabled(true);
        webSettings.setLoadWithOverviewMode(true);
        webSettings.setUseWideViewPort(true);
        webSettings.setMediaPlaybackRequiresUserGesture(false); // Enable auto-play
        webSettings.setAllowContentAccess(true);
        webSettings.setAllowFileAccess(true);

        // Custom User Agent for App Detection
        String userAgent = webSettings.getUserAgentString();
        webSettings.setUserAgentString(userAgent + " SunloAndroidApp");
        
        // Improve performance
        webSettings.setCacheMode(WebSettings.LOAD_DEFAULT);
        // Ensure WebView doesn't pause in background
        webView.resumeTimers();

        // Handle Progress Bar & Title
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (newProgress == 100) {
                    progressBar.setVisibility(View.GONE);
                } else {
                    if (progressBar.getVisibility() == View.GONE) {
                        progressBar.setVisibility(View.VISIBLE);
                    }
                    progressBar.setProgress(newProgress);
                }
            }
        });

        // Handle URL loading
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // Keep all navigation inside the WebView
                return false; 
            }
        });

        // JS Bridge
        webView.addJavascriptInterface(new WebAppInterface(this), "Android");
    }

    public class WebAppInterface {
        Context mContext;

        WebAppInterface(Context c) {
            mContext = c;
        }

        @JavascriptInterface
        public void updateMediaSession(String title, String artist, boolean isPlaying) {
            Intent intent = new Intent(mContext, PlaybackService.class);
            intent.putExtra("title", title);
            intent.putExtra("artist", artist);
            intent.putExtra("isPlaying", isPlaying);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                mContext.startForegroundService(intent);
            } else {
                mContext.startService(intent);
            }
        }
    }

    private class MediaControlReceiver extends BroadcastReceiver {
        @Override
        public void onReceive(Context context, Intent intent) {
            String action = intent.getAction();
            String jsAction = "";
            if (PlaybackService.ACTION_PLAY.equals(action)) jsAction = "play";
            else if (PlaybackService.ACTION_PAUSE.equals(action)) jsAction = "pause";
            else if (PlaybackService.ACTION_NEXT.equals(action)) jsAction = "next";
            else if (PlaybackService.ACTION_PREV.equals(action)) jsAction = "prev";

            if (!jsAction.isEmpty()) {
                final String script = "document.dispatchEvent(new CustomEvent('mediaControl', {detail: {action: '" + jsAction + "'}}));";
                webView.post(() -> webView.evaluateJavascript(script, null));
            }
        }
    }

    private void setupBackPressed() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });
    }
    
    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    protected void onRestoreInstanceState(Bundle savedInstanceState) {
        super.onRestoreInstanceState(savedInstanceState);
        webView.restoreState(savedInstanceState);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        maybeHandleIntent(intent);
    }

    private void maybeHandleIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_VIEW.equals(action)) {
            // Deep link: sunlo://app/... route to site
            if (intent.getData() != null) {
                String path = intent.getData().toString();
                String url = TARGET_URL;
                if (path != null && path.contains("sunlo://")) {
                    // Basic passthrough: send deep link into web app
                    url = TARGET_URL + "?deeplink=" + android.net.Uri.encode(path);
                }
                webView.loadUrl(url);
            }
        } else if ("android.media.action.MEDIA_PLAY_FROM_SEARCH".equals(action)) {
            String query = intent.getStringExtra("query");
            if (query == null && intent.getExtras() != null) {
                query = intent.getExtras().getString("query");
            }
            if (query != null && !query.isEmpty()) {
                webView.loadUrl(TARGET_URL + "?q=" + android.net.Uri.encode(query));
            }
        }
    }

    private void setupShortcuts() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N_MR1) return;
        try {
            ShortcutManager sm = getSystemService(ShortcutManager.class);
            if (sm == null) return;
            ShortcutInfo searchShortcut = new ShortcutInfo.Builder(this, "sunlo_search")
                    .setShortLabel("Search")
                    .setLongLabel("Search in Sunlo")
                    .setIcon(Icon.createWithResource(this, R.mipmap.ic_launcher))
                    .setIntent(new Intent(Intent.ACTION_VIEW).setData(android.net.Uri.parse("sunlo://app/search")))
                    .build();
            ShortcutInfo playMix = new ShortcutInfo.Builder(this, "sunlo_mix")
                    .setShortLabel("Play Mix")
                    .setLongLabel("Play recommended mix")
                    .setIcon(Icon.createWithResource(this, R.mipmap.ic_launcher))
                    .setIntent(new Intent(Intent.ACTION_VIEW).setData(android.net.Uri.parse("sunlo://app/mix")))
                    .build();
            sm.setDynamicShortcuts(java.util.Arrays.asList(searchShortcut, playMix));
        } catch (Exception ignored) {}
    }

    @Override
    protected void onUserLeaveHint() {
        super.onUserLeaveHint();
        // PiP disabled explicitly
    }

    private void enterPipIfSupported() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                PictureInPictureParams params = new PictureInPictureParams.Builder()
                        .setAspectRatio(new Rational(16, 9))
                        .build();
                enterPictureInPictureMode(params);
            } catch (Exception ignored) {}
        }
    }
}
