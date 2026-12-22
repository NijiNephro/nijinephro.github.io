package io.github.nijinephro.nephrocalc;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;

/**
 * The whole app is this one screen: a built-in web view showing the calculator files that are
 * packed inside the app (copied from the website when the app is built).
 *
 * - Chrome is not used, so there is no "Running in Chrome" notice.
 * - Nothing is downloaded: the app works with no internet connection and asks for no permissions.
 * - Links that leave the app (published sources, email) open in the phone's own apps.
 */
public class MainActivity extends ComponentActivity {

    // A private, app-only web address that Android maps to the files inside the app.
    // It never goes to the internet.
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String START_PAGE = "https://" + APP_HOST + "/assets/www/index.html";

    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Draw edge to edge, and keep the page clear of the status bar and navigation bar.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.brand_dark));  // shows behind the status and navigation bars
        webView = new WebView(this);
        webView.setBackgroundColor(getColor(R.color.page_background));
        root.addView(webView);
        setContentView(root);

        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), root);
        bars.setAppearanceLightStatusBars(false);     // white icons on the dark teal bars
        bars.setAppearanceLightNavigationBars(false);

        ViewCompat.setOnApplyWindowInsetsListener(root, (view, insets) -> {
            Insets safe = insets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                            | WindowInsetsCompat.Type.ime());   // and clear of the keyboard
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);   // the calculators are JavaScript
        settings.setAllowFileAccess(false);    // no access to the phone's files
        settings.setAllowContentAccess(false);

        // Serves the files packed in the app (assets/www/...) at https://appassets.androidplatform.net/assets/...
        WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .setDomain(APP_HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (APP_HOST.equals(url.getHost())) {
                    return false;               // a page of the app: show it here
                }
                openOutside(url);               // anything else: hand it to the phone
                return true;
            }
        });

        // Back button: go back a page, or leave the app from the first page.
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

        if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) {
            webView.loadUrl(START_PAGE);
        }
    }

    private void openOutside(Uri url) {
        String scheme = url.getScheme() == null ? "" : url.getScheme();
        Intent intent;
        if (scheme.equals("mailto")) {
            intent = new Intent(Intent.ACTION_SENDTO, url);
        } else if (scheme.equals("https") || scheme.equals("http")) {
            intent = new Intent(Intent.ACTION_VIEW, url);
        } else {
            return;                             // ignore anything unexpected
        }
        try {
            startActivity(intent);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, R.string.no_app_to_open, Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }
}
