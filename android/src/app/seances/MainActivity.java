package app.seances;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.AtomicFile;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Affiche l'interface embarquée et lui donne accès au stockage et au sélecteur de fichiers. */
public class MainActivity extends Activity {
  private static final int EXPORT = 1, IMPORT = 2, MAX_IMPORT = 10_000_000;
  private WebView web;
  private AtomicFile store;
  private String pendingExport;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    store = new AtomicFile(new File(getFilesDir(), "seances.json"));
    if (state != null) pendingExport = state.getString("export");
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.bg));
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setTextZoom(100);
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Bridge(), "Android");
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
  }

  private final class Bridge {
    @JavascriptInterface public String load() {
      try { return new String(store.readFully(), StandardCharsets.UTF_8); }
      catch (java.io.IOException e) { return null; }
    }
    @JavascriptInterface public boolean save(String json) {
      FileOutputStream out = null;
      try {
        out = store.startWrite();
        out.write(json.getBytes(StandardCharsets.UTF_8));
        store.finishWrite(out);
        return true;
      } catch (java.io.IOException e) {
        if (out != null) store.failWrite(out);
        return false;
      }
    }
    @JavascriptInterface public void importFile() {
      runOnUiThread(() -> {
        // tous les types : selon le gestionnaire de fichiers, un CSV est annoncé de façons différentes
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try { startActivityForResult(i, IMPORT); }
        catch (RuntimeException e) { imported(null); }
      });
    }
    @JavascriptInterface public void exportFile(String name, String text) {
      runOnUiThread(() -> {
        pendingExport = text;
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType("text/csv").putExtra(Intent.EXTRA_TITLE, name);
        try { startActivityForResult(i, EXPORT); }
        catch (RuntimeException e) { exported(false); }
      });
    }
  }

  private void exported(boolean ok) {
    pendingExport = null;
    web.evaluateJavascript("onExported(" + ok + ")", null);
  }

  /** Transmet le contenu brut du fichier à l'interface, qui gère l'encodage ; null si illisible. */
  private void imported(byte[] data) {
    String arg = data == null ? "null" : "'" + Base64.encodeToString(data, Base64.NO_WRAP) + "'";
    web.evaluateJavascript("onImported(" + arg + ")", null);
  }

  private void readImport(Uri uri) {
    new Thread(() -> {
      byte[] data = null;
      try (InputStream in = getContentResolver().openInputStream(uri)) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        for (int n; (n = in.read(buf)) > 0 && out.size() < MAX_IMPORT; ) out.write(buf, 0, n);
        if (out.size() < MAX_IMPORT) data = out.toByteArray();
      } catch (java.io.IOException | RuntimeException e) { data = null; }
      final byte[] result = data;
      runOnUiThread(() -> { if (!isDestroyed()) imported(result); });
    }).start();
  }

  @Override protected void onActivityResult(int request, int result, Intent data) {
    Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
    if (request == IMPORT) {
      if (uri != null) readImport(uri);
    } else if (request == EXPORT) {
      if (uri == null || pendingExport == null) { pendingExport = null; return; }
      boolean ok = false;
      try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
        out.write(pendingExport.getBytes(StandardCharsets.UTF_8));
        ok = true;
      } catch (java.io.IOException | RuntimeException e) { ok = false; }
      exported(ok);
    }
  }

  @Override protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    // au-delà, le système refuserait l'état ; l'export est alors simplement à relancer
    if (pendingExport != null && pendingExport.length() < 200000) out.putString("export", pendingExport);
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("appBack()", r -> { if (!"true".equals(r)) finish(); });
  }

  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
