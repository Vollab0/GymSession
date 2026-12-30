package app.seances;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.AtomicFile;
import android.util.Log;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Iterator;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Reçoit de l'app Band 10 (bracelet Xiaomi) les pas et les calories actives de chaque jour : {synced, days: {'AAAA-MM-JJ': [pas, kcal]}}.
 * Seule la vraie app Band 10 peut écrire, et personne ne peut lire. Le fichier n'entre pas dans la sauvegarde Google.
 */
public class Band10 extends ContentProvider {
  private static final String APP = "io.github.vollab0.band";
  /** Empreinte du certificat de Band 10 : les deux apps n'ont pas la même clé. */
  private static final String CERTIFICATE = "6f5c61f851541e8190f53d46fda8097089270522851a0269aa755e9768d3bff3";
  /** Sans rien pour aujourd'hui, une synchro de moins de 6 h veut dire « pas encore bougé » (même règle dans calories.js). */
  private static final long FRESH = 6 * 3600_000L;

  @Override public Bundle call(String method, String arg, Bundle extras) {
    Context c = getContext();
    if (!APP.equals(getCallingPackage()) || !installed(c)) throw new SecurityException("Band 10");
    if (!"put".equals(method) || arg == null) return null;
    try { merge(c, new JSONObject(arg)); }
    catch (JSONException | IOException | RuntimeException e) { Log.e("GymSession", "Band 10", e); return null; }
    Widgets.refreshKcal(c);
    MainActivity.bandChanged();
    return Bundle.EMPTY;
  }

  static boolean installed(Context c) {
    if (Build.VERSION.SDK_INT < 28) return false;
    byte[] b = new byte[32];
    for (int i = 0; i < 32; i++) b[i] = (byte) Integer.parseInt(CERTIFICATE.substring(2 * i, 2 * i + 2), 16);
    try { return c.getPackageManager().hasSigningCertificate(APP, b, PackageManager.CERT_INPUT_SHA256); }
    catch (RuntimeException e) { return false; }
  }

  private static AtomicFile file(Context c) { return new AtomicFile(new File(c.getNoBackupFilesDir(), "band10.json")); }

  static synchronized JSONObject read(Context c) {
    try { return new JSONObject(new String(file(c).readFully(), StandardCharsets.UTF_8)); }
    catch (IOException | JSONException e) { return new JSONObject(); }
  }

  /** Les jours reçus remplacent les mêmes jours ; les plus anciens restent. */
  private static synchronized void merge(Context c, JSONObject in) throws JSONException, IOException {
    JSONObject old = read(c), days = old.optJSONObject("days"), got = in.getJSONObject("days");
    if (days == null) days = new JSONObject();
    for (Iterator<String> k = got.keys(); k.hasNext(); ) {
      String day = LocalDate.parse(k.next()).toString();
      JSONArray v = got.getJSONArray(day);
      days.put(day, new JSONArray().put(Math.max(0, v.getInt(0))).put(Math.max(0, v.getInt(1))));
    }
    String json = new JSONObject().put("synced", in.getLong("synced")).put("days", days).toString();
    AtomicFile f = file(c);
    FileOutputStream out = f.startWrite();
    try { out.write(json.getBytes(StandardCharsets.UTF_8)); f.finishWrite(out); }
    catch (IOException e) { f.failWrite(out); throw e; }
  }

  /** Calories actives d'aujourd'hui, ou -1 si le bracelet n'en dit rien. */
  static int today(Context c) {
    JSONObject d = read(c), days = d.optJSONObject("days");
    JSONArray v = days == null ? null : days.optJSONArray(LocalDate.now().toString());
    return v != null ? v.optInt(1) : System.currentTimeMillis() - d.optLong("synced") < FRESH ? 0 : -1;
  }

  // rien d'autre n'est permis
  @Override public boolean onCreate() { return true; }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
  @Override public String getType(Uri u) { return null; }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
