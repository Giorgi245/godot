package com.imperium.rpg;
import android.app.Activity; import android.graphics.Color; import android.os.Bundle; import android.view.View; import android.view.WindowManager; import android.webkit.WebView;
public class MainActivity extends Activity {
  private WebView w;
  @Override protected void onCreate(Bundle b){ super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    w=new WebView(this); w.setBackgroundColor(Color.rgb(26,15,11)); w.setOverScrollMode(View.OVER_SCROLL_NEVER);
    w.getSettings().setJavaScriptEnabled(true); w.getSettings().setDomStorageEnabled(true);
    w.getSettings().setMediaPlaybackRequiresUserGesture(false); w.getSettings().setTextZoom(100);
    setContentView(w); w.loadUrl("file:///android_asset/index.html"); }
  @Override public void onWindowFocusChanged(boolean f){ super.onWindowFocusChanged(f); if(f) w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
  @Override protected void onPause(){ super.onPause(); w.onPause(); }
  @Override protected void onResume(){ super.onResume(); w.onResume(); }
  // Back opens or closes the menu instead of quitting; from the title screen it leaves the game.
  @Override public void onBackPressed(){ w.evaluateJavascript("(function(){var d=window.__imperium;if(!d)return 0;if(d.G.mode==='title'&&!document.querySelector('#panel.on'))return 0;d.ui.escape();return 1})()", r->{ if(!"1".equals(r)) finish(); }); }
}
