package com.theblues.chaseam;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.WindowInsets;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.Collections;

/** Permission-free offline shell. Only the fixed local origin can serve content. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ENTRY = "https://" + HOST + "/assets/index.html";
    private WebView game;
    private FrameLayout frame;
    private LinearLayout startup;
    private TextView status;
    private boolean backgrounded, ready, failed;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable watchdog = () -> startupFailure("Startup did not finish within 45 seconds. Close and retry. If this repeats, send this message and the Android System WebView version to support.");

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        frame = new FrameLayout(this);
        frame.setBackgroundColor(Color.rgb(23,44,48));
        setContentView(frame);
        frame.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(), insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        showStartup("Opening the offline game…");
        frame.post(this::openGame);
    }
    private void showStartup(String text) {
        startup = new LinearLayout(this);
        startup.setOrientation(LinearLayout.VERTICAL);
        startup.setPadding(24,32,24,24);
        startup.setBackgroundColor(Color.rgb(23,44,48));
        TextView title = new TextView(this);
        title.setText("CHASE AM! · THE BLUES");title.setTextColor(Color.rgb(245,197,104));title.setTextSize(25);
        startup.addView(title);
        ProgressBar spinner = new ProgressBar(this);startup.addView(spinner);
        status = new TextView(this);status.setText(text);status.setTextColor(Color.WHITE);status.setTextSize(17);status.setPadding(0,20,0,20);startup.addView(status);
        frame.addView(startup,new FrameLayout.LayoutParams(-1,-1));
    }
    private void openGame() {
        discardGame(); frame.removeAllViews(); ready=false;failed=false;
        showStartup("Loading bundled HTML and JavaScript…");
        try {
            game = new WebView(this);game.setBackgroundColor(Color.rgb(23,44,48));
            frame.addView(game,0,new FrameLayout.LayoutParams(-1,-1));
            WebSettings settings=game.getSettings();
            settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
            settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);
            settings.setBlockNetworkLoads(true);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            settings.setMediaPlaybackRequiresUserGesture(true);settings.setSupportZoom(false);
            if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE)!=0) WebView.setWebContentsDebuggingEnabled(true);
            game.addJavascriptInterface(new StartupBridge(),"ChaseNative");
            game.setWebChromeClient(new WebChromeClient() {
                @Override public boolean onConsoleMessage(ConsoleMessage message) {
                    if(message.messageLevel()==ConsoleMessage.MessageLevel.ERROR) {
                        String detail=message.message()+" ("+message.sourceId()+":"+message.lineNumber()+")";
                        Log.e("ChaseAm",detail);
                        if(!ready) runOnUiThread(()->startupFailure("JavaScript: "+detail));
                    }
                    return true;
                }
            });
            game.setWebViewClient(new WebViewClient() {
                @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request) { return true; }
                @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request) {
                    Uri url=request.getUrl();
                    if(!"https".equals(url.getScheme())||!HOST.equals(url.getHost())||url.getPort()!=-1||!"GET".equals(request.getMethod())) return missing("Blocked non-local request");
                    String route=url.getPath();
                    if(route==null||!route.startsWith("/assets/")) return missing("Unknown route");
                    String file=route.substring(8);
                    // Fixed local allowlist: no traversal, arbitrary files, CDN, or remote origin.
                    if(!file.equals("index.html")&&!file.equals("styles.css")&&!file.equals("startup.js")&&!file.equals("game-3d.js")&&!file.equals("hero.glb")&&!file.equals("crowd.glb")&&!file.equals("unity-explore.wav")&&!file.equals("unity-chase.wav")) return missing("Unknown local asset");
                    String mime=file.endsWith(".html")?"text/html":file.endsWith(".css")?"text/css":file.endsWith(".glb")?"model/gltf-binary":file.endsWith(".wav")?"audio/wav":"application/javascript";
                    try {
                        WebResourceResponse response=new WebResourceResponse(mime,(file.endsWith(".glb")||file.endsWith(".wav"))?null:"UTF-8",getAssets().open(file,android.content.res.AssetManager.ACCESS_STREAMING));
                        response.setResponseHeaders(Collections.singletonMap("Cache-Control","no-store"));return response;
                    } catch(IOException error) {
                        runOnUiThread(()->startupFailure("Missing packaged asset: "+file));return missing("Asset missing");
                    }
                }
                @Override public void onPageFinished(WebView view,String url) { if(!ready&&!failed) status.setText("Local page loaded. Initializing Babylon.js and the neighbourhood…"); }
                @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error) {
                    runOnUiThread(()->startupFailure("Local page error "+error.getErrorCode()+": "+error.getDescription()+" · "+request.getUrl().getPath()));
                }
                @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse response) {
                    runOnUiThread(()->startupFailure("Local asset HTTP "+response.getStatusCode()+" · "+request.getUrl().getPath()));
                }
                @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail) {
                    if(view==game){game=null;frame.removeView(view);view.destroy();startupFailure(detail.didCrash()?"The WebView graphics process crashed. Retry using Low graphics.":"Android reclaimed the graphics process. Close other apps and retry.");}return true;
                }
            });
            handler.postDelayed(watchdog,45000);
            game.loadUrl(ENTRY);
            if(backgrounded)game.onPause();
        } catch(Exception error) { startupFailure("Android WebView initialization: "+error.getClass().getSimpleName()+": "+error.getMessage()); }
    }
    private static WebResourceResponse missing(String reason) {
        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(reason.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
    }
    private final class StartupBridge {
        @JavascriptInterface public void ready() { runOnUiThread(()->{if(failed)return;ready=true;handler.removeCallbacks(watchdog);if(startup!=null)frame.removeView(startup);}); }
        @JavascriptInterface public void failed(String detail) { runOnUiThread(()->startupFailure(detail)); }
    }
    private void startupFailure(String text) {
        if(failed)return;failed=true;handler.removeCallbacks(watchdog);Log.e("ChaseAm",text);
        if(startup==null||startup.getParent()==null)showStartup(text);
        startup.removeAllViews();
        TextView message=new TextView(this);message.setText("CHASE AM! · Startup diagnostics\n\n"+text+"\n\nAndroid "+Build.VERSION.RELEASE+" · "+Build.MANUFACTURER+" "+Build.MODEL+webViewVersion());message.setTextColor(Color.WHITE);message.setTextSize(17);message.setTextIsSelectable(true);startup.addView(message);
        Button retry=new Button(this);retry.setText("RESTART GAME");retry.setOnClickListener(v->openGame());startup.addView(retry);
        Button exit=new Button(this);exit.setText("CLOSE");exit.setOnClickListener(v->finish());startup.addView(exit);startup.bringToFront();
    }
    private String webViewVersion(){try{return "\nWebView "+WebView.getCurrentWebViewPackage().versionName;}catch(Exception e){return "\nWebView version unavailable";}}
    private void discardGame(){handler.removeCallbacks(watchdog);if(game==null)return;WebView old=game;game=null;if(old.getParent() instanceof ViewGroup)((ViewGroup)old.getParent()).removeView(old);old.removeJavascriptInterface("ChaseNative");old.destroy();}
    @Override protected void onPause(){backgrounded=true;handler.removeCallbacks(watchdog);if(game!=null){game.evaluateJavascript("window.dispatchEvent(new Event('blur'));",null);game.onPause();}super.onPause();}
    @Override protected void onResume(){super.onResume();backgrounded=false;if(game!=null){game.onResume();if(!ready&&!failed){handler.removeCallbacks(watchdog);handler.postDelayed(watchdog,45000);}}}
    @SuppressWarnings("deprecation") @Override public void onBackPressed(){if(game==null||failed){finish();return;}game.evaluateJavascript("typeof window.chaseNativeBack==='function' && window.chaseNativeBack()",handled->{if(!"true".equals(handled))finish();});}
    @Override protected void onDestroy(){discardGame();super.onDestroy();}
}
