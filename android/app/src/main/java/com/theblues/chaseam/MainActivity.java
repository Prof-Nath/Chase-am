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
    private TextView status, diagnosticText;
    private final StringBuilder sessionLog = new StringBuilder();
    private String firstFailure;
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
        discardGame(); frame.removeAllViews(); ready=false;failed=false;diagnosticText=null;firstFailure=null;sessionLog.setLength(0);
        recordDiagnostic("START · Android "+Build.VERSION.RELEASE+" · "+Build.MANUFACTURER+" "+Build.MODEL+webViewVersion());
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
                    String detail=message.message()+" ("+message.sourceId()+":"+message.lineNumber()+")";
                    recordDiagnostic("CONSOLE "+message.messageLevel()+" · "+detail);
                    // Console severity alone is not a startup failure. Uncaught errors,
                    // rejected promises and renderer failures have explicit fatal paths.

                    return true;
                }
            });
            game.setWebViewClient(new WebViewClient() {
                @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request) { return true; }
                @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request) {
                    Uri url=request.getUrl();
                    recordDiagnostic("REQUEST "+request.getMethod()+" · "+url);
                    if(!"https".equals(url.getScheme())||!HOST.equals(url.getHost())||url.getPort()!=-1||!"GET".equals(request.getMethod())) return missing("Blocked non-local request");
                    if(isOptionalBrowserIcon(request)) {recordDiagnostic("OPTIONAL ICON · 204");return new WebResourceResponse("image/x-icon",null,204,"No Content",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
                    String route=url.getPath();
                    if(route==null||!route.startsWith("/assets/")) return missing("Unknown route");
                    String file=route.substring(8);
                    // Fixed local allowlist: no traversal, arbitrary files, CDN, or remote origin.
                    if(!file.equals("index.html")&&!file.equals("styles.css")&&!file.equals("startup.js")&&!file.equals("game-3d.js")&&!file.equals("hero.glb")&&!file.equals("crowd.glb")&&!file.equals("unity-explore.wav")&&!file.equals("unity-chase.wav")) return missing("Unknown local asset");
                    String mime=file.endsWith(".html")?"text/html":file.endsWith(".css")?"text/css":file.endsWith(".glb")?"model/gltf-binary":file.endsWith(".wav")?"audio/wav":"application/javascript";
                    try {
                        WebResourceResponse response=new WebResourceResponse(mime,(file.endsWith(".glb")||file.endsWith(".wav"))?null:"UTF-8",getAssets().open(file,android.content.res.AssetManager.ACCESS_STREAMING));
                        response.setResponseHeaders(Collections.singletonMap("Cache-Control","no-store"));recordDiagnostic("LOCAL ASSET 200 · "+file+" · "+mime);return response;
                    } catch(IOException error) {
                        runOnUiThread(()->startupFailure("Missing packaged asset: "+file));return missing("Asset missing");
                    }
                }
                @Override public void onPageFinished(WebView view,String url) { recordDiagnostic("PAGE FINISHED · "+url);if(!ready&&!failed) status.setText("Local page loaded. Initializing Babylon.js and the neighbourhood…"); }
                @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error) {
                    if(isOptionalBrowserIcon(request)) return;
                    runOnUiThread(()->startupFailure("Local page error "+error.getErrorCode()+": "+error.getDescription()+" · "+request.getUrl().getPath()));
                }
                @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse response) {
                    if(isOptionalBrowserIcon(request)) return;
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
    // Browser metadata is optional; game HTML, scripts, models and audio remain fatal on failure.
    private static boolean isOptionalBrowserIcon(WebResourceRequest request) {
        Uri url=request.getUrl();
        return LocalRequestPolicy.isOptionalIcon(request.isForMainFrame(), request.getMethod(),
            url.getScheme(), url.getHost(), url.getPort(), url.getPath());
    }
    private static WebResourceResponse missing(String reason) {
        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(reason.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
    }
    private final class StartupBridge {
        @JavascriptInterface public void ready() { runOnUiThread(()->{recordDiagnostic("READY · game menu initialized and first 3D frame rendered");if(failed)return;ready=true;handler.removeCallbacks(watchdog);if(startup!=null)frame.removeView(startup);}); }
        @JavascriptInterface public void event(String detail) { recordDiagnostic("JS STAGE · "+detail); }
        @JavascriptInterface public void failed(String detail) { runOnUiThread(()->startupFailure(detail)); }
    }
    private void recordDiagnostic(String text) {
        for(int offset=0;offset<text.length();offset+=3000) Log.i("ChaseAm",text.substring(offset,Math.min(text.length(),offset+3000)));
        runOnUiThread(()->{
            sessionLog.append(android.os.SystemClock.elapsedRealtime()).append(" · ").append(text).append('\n');
            if(sessionLog.length()>131072) sessionLog.delete(0,sessionLog.length()-131072);
            if(diagnosticText!=null) diagnosticText.setText(diagnosticDetails());
        });
    }
    private String diagnosticDetails() {
        return "CHASE AM! · Startup diagnostics\n\n"+firstFailure+"\n\nSession log (last 128K characters; full console also sent to Logcat):\n"+sessionLog;
    }
    private void startupFailure(String text) {
        recordDiagnostic("FAILURE · "+text);
        if(failed)return;
        firstFailure=text;failed=true;handler.removeCallbacks(watchdog);
        if(startup==null||startup.getParent()==null)showStartup(text);
        startup.removeAllViews();
        ScrollView scroll=new ScrollView(this);
        diagnosticText=new TextView(this);diagnosticText.setText(diagnosticDetails());diagnosticText.setTextColor(Color.WHITE);diagnosticText.setTextSize(14);diagnosticText.setTextIsSelectable(true);scroll.addView(diagnosticText);
        startup.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        Button copy=new Button(this);copy.setText("COPY DIAGNOSTICS");copy.setOnClickListener(v->{android.content.ClipboardManager clipboard=(android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE);clipboard.setPrimaryClip(android.content.ClipData.newPlainText("CHASE AM diagnostics",diagnosticDetails()));Toast.makeText(this,"Diagnostics copied",Toast.LENGTH_SHORT).show();});startup.addView(copy);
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
