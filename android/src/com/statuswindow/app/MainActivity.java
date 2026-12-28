package com.statuswindow.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Thin native shell: hosts the shared web app (app/ bundled into assets/app) inside a
 * WebView. Only bundled file:///android_asset content can call the JS bridge; any
 * remote navigation is pushed to the system browser, so the bridge is never exposed
 * to third-party pages.
 */
public class MainActivity extends Activity {

    private WebView webView;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#070912"));

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // enables localStorage persistence
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);            // load bundled assets
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        // External https links open in the browser, never inside this shell.
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                String scheme = u.getScheme();
                if ("file".equals(scheme)) return false; // bundled app
                if ("http".equals(scheme) || "https".equals(scheme)) {
                    try {
                        startActivity(new android.content.Intent(
                                android.content.Intent.ACTION_VIEW, u));
                    } catch (Exception ignore) {
                    }
                    return true;
                }
                return true; // block everything else
            }
        });

        // Native HTTP bridge for the AI coach (works around WebView CORS on file://).
        webView.addJavascriptInterface(new HttpBridge(), "AndroidHttp");

        setContentView(webView);
        webView.loadUrl("file:///android_asset/app/index.html");
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
