package app.seances;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BlurMaskFilter;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Widgets de l'écran d'accueil. L'interface (coach.js, widgetData) envoie les séances récentes et les textes déjà
 * traduits à chaque enregistrement ; ici, on ne calcule que ce qui dépend du jour, pour rester juste app fermée.
 */
public abstract class Widgets extends AppWidgetProvider {
  private static final String DAY = "app.seances.JOUR";
  private static final Class<?>[] ALL = {Muscles.class, Next.class, Week.class, Kcal.class};

  /** Muscles travaillés sur 7 ou 30 jours, au choix dans le widget. */
  public static class Muscles extends Widgets {
    private static final String PERIOD = "app.seances.PERIODE";
    @Override RemoteViews build(Context c, JSONObject d, int id, int w, int h) throws JSONException {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_muscles);
      int days = prefs(c).getInt("p" + id, 30), n = 0;
      Map<String, Double> vol = new HashMap<>();
      JSONArray s = d.getJSONArray("s");
      for (int i = 0; i < s.length(); i++) {
        long ago = ago(s.getJSONObject(i).getString("d"));
        if (ago < 0 || ago >= days) continue;
        n++;
        add(vol, s.getJSONObject(i).getJSONObject("v"));
      }
      JSONObject types = d.getJSONObject("mt");
      image(c, v, R.id.body, dark -> draw(c, types, vol, dark));
      choice(c, v, R.id.d7, d.getString("days"), id, 7, days);
      choice(c, v, R.id.d30, d.optString("days30", "30"), id, 30, days);
      v.setTextViewText(R.id.count, count(d, "n", n));
      show(v, R.id.count, w >= 230);
      show(v, R.id.head, h >= 150);
      v.setContentDescription(R.id.body, d.getString("worked"));
      v.setOnClickPendingIntent(android.R.id.background, open(c, days == 30 ? "recap30" : "recap", days == 30 ? 15 : 11));
      return v;
    }

    private static void choice(Context c, RemoteViews v, int view, String text, int id, int days, int now) {
      v.setTextViewText(view, text);
      v.setInt(view, "setBackgroundResource", days == now ? R.drawable.w_today : 0);
      v.setOnClickPendingIntent(view, PendingIntent.getBroadcast(c, id * 100 + days, new Intent(c, Muscles.class).setAction(PERIOD)
          .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id).putExtra("days", days), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
    }

    @Override public void onReceive(Context c, Intent i) {
      if (!PERIOD.equals(i.getAction())) { super.onReceive(c, i); return; }
      int id = i.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0);
      prefs(c).edit().putInt("p" + id, i.getIntExtra("days", 30)).commit();
      onUpdate(c, AppWidgetManager.getInstance(c), new int[] {id});
    }

    @Override public void onDeleted(Context c, int[] ids) {
      SharedPreferences.Editor e = prefs(c).edit();
      for (int id : ids) e.remove("p" + id);
      e.apply();
    }
  }

  /** Séance proposée, dans le style de l'app : fond neutre, couleur du type en petites touches. */
  public static class Next extends Widgets {
    private static final int[] ROWS = {R.id.r1, R.id.r2, R.id.r3, R.id.r4, R.id.r5}, NAMES = {R.id.l1, R.id.l2, R.id.l3, R.id.l4, R.id.l5},
        TICKS = {R.id.t1, R.id.t2, R.id.t3, R.id.t4, R.id.t5}, DETAILS = {R.id.v1, R.id.v2, R.id.v3, R.id.v4, R.id.v5};
    @Override RemoteViews build(Context c, JSONObject d, int id, int w, int h) throws JSONException {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_next);
      JSONObject p = d.getJSONObject("next");
      String type = p.getString("t");
      boolean push = type.equals("push"), pull = type.equals("pull");
      int tick = push ? R.drawable.w_tick_push : pull ? R.drawable.w_tick_pull : R.drawable.w_tick_legs;
      v.setInt(R.id.go, "setBackgroundResource", push ? R.drawable.w_go_push : pull ? R.drawable.w_go_pull : R.drawable.w_go_legs);
      if (Build.VERSION.SDK_INT >= 31) v.setColorInt(R.id.title, "setTextColor", color(type, false), color(type, true));
      else v.setTextColor(R.id.title, color(type, dark(c)));
      v.setTextViewText(R.id.title, p.getString("name"));
      v.setTextViewText(R.id.since, p.isNull("last") ? p.getString("s0") : count(p, "s", (int) Math.max(0, ago(p.getString("last")))));
      JSONArray x = p.getJSONArray("x");
      // l'en-tête et les marges prennent environ 92 dp, une ligne au moins 30
      int room = Math.min(x.length(), (h - 92) / 30);
      StringBuilder all = new StringBuilder();
      for (int i = 0; i < ROWS.length; i++) {
        show(v, ROWS[i], i < room);
        if (i >= x.length()) continue;
        JSONArray e = x.optJSONArray(i); // une simple chaîne dans les données d'avant la 1.8
        String name = e == null ? x.getString(i) : e.getString(0);
        all.append(i > 0 ? ", " : "").append(name);
        v.setInt(TICKS[i], "setBackgroundResource", tick);
        v.setTextViewText(NAMES[i], name);
        v.setTextViewText(DETAILS[i], e == null || w < 200 ? "" : e.getString(1));
      }
      v.setTextViewText(R.id.all, all);
      show(v, R.id.all, room < 1);
      v.setContentDescription(R.id.go, d.getString("see"));
      v.setOnClickPendingIntent(android.R.id.background, open(c, type, 12));
      return v;
    }
  }

  /** Semaine en cours, du lundi au dimanche : un disque par séance. */
  public static class Week extends Widgets {
    private static final int[] DAYS = {R.id.l1, R.id.l2, R.id.l3, R.id.l4, R.id.l5, R.id.l6, R.id.l7};
    @Override RemoteViews build(Context c, JSONObject d, int id, int w, int h) throws JSONException {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_week);
      LocalDate today = LocalDate.now(), monday = today.minusDays(today.getDayOfWeek().getValue() - 1);
      JSONObject[][] week = new JSONObject[7][3];
      int n = 0;
      JSONArray s = d.getJSONArray("s");
      for (int i = 0; i < s.length(); i++) {
        long k = ChronoUnit.DAYS.between(monday, LocalDate.parse(s.getJSONObject(i).getString("d")));
        if (k < 0 || k > 6) continue;
        n++;
        for (int j = 0; j < 3; j++) if (week[(int) k][j] == null) { week[(int) k][j] = s.getJSONObject(i); break; }
      }
      // dessin aux proportions de la place restante : marges, bouton, titre et jours retirés
      int bw = Math.max(120, w - 82), bh = Math.max(24, h - (h >= 100 ? 78 : 48));
      image(c, v, R.id.body, dark -> bar(week, dark, bw, bh));
      v.setTextViewText(R.id.title, count(d, "w", n));
      show(v, R.id.head, h >= 100);
      JSONArray names = d.getJSONArray("wd");
      for (int i = 0; i < 7; i++) {
        boolean now = i == today.getDayOfWeek().getValue() - 1;
        v.setTextViewText(DAYS[i], names.getString(i));
        v.setInt(DAYS[i], "setBackgroundResource", now ? R.drawable.w_today : 0);
      }
      v.setContentDescription(R.id.add, d.getString("add"));
      v.setOnClickPendingIntent(R.id.add, open(c, "add", 13));
      v.setOnClickPendingIntent(android.R.id.background, open(c, "home", 14));
      return v;
    }

    /** Dimensions en dp, dessinées trois fois plus grand. */
    private static Bitmap bar(JSONObject[][] week, boolean dark, int w, int h) throws JSONException {
      Bitmap b = Bitmap.createBitmap(w * 3, h * 3, Bitmap.Config.ARGB_8888);
      Canvas g = new Canvas(b);
      g.scale(3, 3);
      Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
      p.setColor(dark ? 0xff5a606c : 0xffa9afba);
      float mid = h / 2f, day = w / 7f, tall = Math.min(h, 76);
      g.drawRoundRect(0, mid - 2.5f, w, mid + 2.5f, 2.5f, 2.5f, p);
      for (int i = 0; i < 7; i++) {
        int n = 0;
        while (n < 3 && week[i][n] != null) n++;
        float size = Math.min(12, (day - 4 - 2 * (n - 1)) / Math.max(1, n));
        for (int j = 0; j < n; j++) {
          float half = tall / 2 * (float) Math.min(1, .5 + week[i][j].getInt("n") * .1), x = (i + .5f) * day + (j - (n - 1) / 2f) * (size + 2);
          p.setColor(color(week[i][j].getString("t"), dark));
          g.drawRoundRect(x - size / 2, mid - half, x + size / 2, mid + half, 3.5f, 3.5f, p);
        }
      }
      return b;
    }
  }

  /** Calories du jour, sport compris : le nombre et le mot « calories » dans la police de l'app, devant une grande flamme. */
  public static class Kcal extends Widgets {
    @Override RemoteViews build(Context c, JSONObject d, int id, int w, int h) throws JSONException {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_kcal);
      JSONObject k = d.optJSONObject("kc");
      String text = "?"; // profil pas encore rempli
      if (k != null) {
        int n = k.getInt("base");
        JSONArray s = d.getJSONArray("s");
        for (int i = 0; i < s.length(); i++) if (ago(s.getJSONObject(i).getString("d")) == 0) n += s.getJSONObject(i).optInt("k");
        text = n < 1000 ? "" + n : n / 1000 + k.getString("sep") + String.format(Locale.ROOT, "%03d", n % 1000);
      }
      String shown = text, word = d.optString("cal", "calories");
      Typeface bold = c.getResources().getFont(R.font.chiffres), soft = c.getResources().getFont(R.font.mot);
      image(c, v, R.id.body, dark -> number(bold, soft, shown, word, dark));
      v.setContentDescription(R.id.body, shown + " " + word);
      v.setOnClickPendingIntent(android.R.id.background, open(c, "kcal", 16));
      return v;
    }

    /** Le nombre et le mot, alignés à gauche ; la flamme du fond est dans la mise en page. */
    private static Bitmap number(Typeface bold, Typeface soft, String text, String word, boolean dark) {
      Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
      p.setTypeface(bold);
      p.setTextSize(120);
      p.setColor(dark ? 0xffffffff : 0xff16181d);
      Rect r = new Rect();
      p.getTextBounds("0", 0, 1, r);
      Paint q = new Paint(p);
      q.setTypeface(soft);
      q.setTextSize(47);
      q.setColor(dark ? 0xffa3a29f : 0xff5f6571);
      // jamais plus étroit qu'un nombre à quatre chiffres : la taille des lettres reste la même
      float wide = Math.max(p.measureText("2 000"), Math.max(p.measureText(text), q.measureText(word)));
      int base = 4 + r.height();
      Bitmap b = Bitmap.createBitmap((int) Math.ceil(wide) + 4, base + 67, Bitmap.Config.ARGB_8888);
      Canvas g = new Canvas(b);
      g.drawText(text, 0, base - r.bottom, p);
      g.drawText(word, 0, base + 62, q);
      return b;
    }
  }

  abstract RemoteViews build(Context c, JSONObject d, int id, int w, int h) throws JSONException;

  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
    JSONObject d = null;
    try { d = new JSONObject(prefs(c).getString("data", "")); } catch (JSONException e) { /* app jamais ouverte depuis l'installation */ }
    for (int id : ids) {
      RemoteViews v = null;
      Bundle o = m.getAppWidgetOptions(id);
      // en portrait, la largeur est la plus petite des deux bornes et la hauteur la plus grande
      int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 200);
      if (d != null) try { v = build(c, d, id, w, h); } catch (JSONException | RuntimeException e) { Log.e("GymSession", "widget", e); v = null; }
      if (v == null) {
        v = new RemoteViews(c.getPackageName(), R.layout.w_empty);
        v.setOnClickPendingIntent(android.R.id.background, open(c, "home", 14));
      }
      m.updateAppWidget(id, v);
    }
    tomorrow(c);
  }

  @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { onUpdate(c, m, new int[] {id}); }

  @Override public void onReceive(Context c, Intent i) {
    if (DAY.equals(i.getAction())) refresh(c); else super.onReceive(c, i);
  }

  static void set(Context c, String json) {
    if (json.equals(prefs(c).getString("data", null))) return;
    prefs(c).edit().putString("data", json).commit();
    refresh(c);
  }

  /** Redessine tous les widgets posés. */
  static void refresh(Context c) {
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    if (m == null) return;
    for (Class<?> k : ALL) {
      int[] ids = m.getAppWidgetIds(new ComponentName(c, k));
      if (ids.length > 0) c.sendBroadcast(new Intent(c, k).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids));
    }
  }

  /** Le contenu change à minuit : une seule alarme, sans réveiller le téléphone. */
  private static void tomorrow(Context c) {
    long at = LocalDate.now().plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli() + 5000;
    c.getSystemService(AlarmManager.class).setWindow(AlarmManager.RTC, at, 600_000L, PendingIntent.getBroadcast(c, 1,
        new Intent(c, Week.class).setAction(DAY), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
  }

  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("widgets", Context.MODE_PRIVATE); }
  private static long ago(String day) { return ChronoUnit.DAYS.between(LocalDate.parse(day), LocalDate.now()); }
  private static void show(RemoteViews v, int id, boolean on) { v.setViewVisibility(id, on ? View.VISIBLE : View.GONE); }
  private static boolean dark(Context c) { return (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES; }

  /** Texte accordé : clé0 pour zéro, clé1 pour un, clén au-delà. */
  private static String count(JSONObject d, String key, int n) throws JSONException {
    return d.getString(key + (n == 0 ? "0" : n == 1 ? "1" : "n")).replace("{n}", String.valueOf(n));
  }

  private static PendingIntent open(Context c, String what, int code) {
    return PendingIntent.getActivity(c, code, new Intent(c, MainActivity.class).putExtra(Reminders.TYPE, what)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
  }

  private static int color(String type, boolean dark) {
    switch (type) {
      case "push": return dark ? 0xffff6259 : 0xfff4574e;
      case "pull": return dark ? 0xff5b9bff : 0xff4a8df5;
      case "legs": return dark ? 0xfff7c331 : 0xffeeb51c;
      default: return dark ? 0xff4ec67f : 0xff38b36b;
    }
  }

  private static int vivid(String type, boolean dark) {
    switch (type) {
      case "push": return dark ? 0xff4438 : 0xf93a2e;
      case "pull": return dark ? 0x3a8bff : 0x1f78ff;
      default: return dark ? 0xffc50a : 0xffb800;
    }
  }

  private static void add(Map<String, Double> vol, JSONObject v) throws JSONException {
    for (Iterator<String> k = v.keys(); k.hasNext(); ) {
      String m = k.next();
      Double old = vol.get(m);
      vol.put(m, (old == null ? 0 : old) + v.getDouble(m));
    }
  }

  private interface Draw { Bitmap draw(boolean dark) throws JSONException; }

  /** Depuis Android 12, le lanceur choisit lui-même la version claire ou sombre. */
  private static void image(Context c, RemoteViews v, int id, Draw draw) throws JSONException {
    if (Build.VERSION.SDK_INT >= 31) v.setIcon(id, "setImageIcon", Icon.createWithBitmap(draw.draw(false)), Icon.createWithBitmap(draw.draw(true)));
    else v.setImageViewBitmap(id, draw.draw(dark(c)));
  }

  private static final int W = 288, H = 564, GAP = 20, PAD = 10;

  private static Bitmap draw(Context c, JSONObject types, Map<String, Double> vol, boolean dark) throws JSONException {
    Bitmap out = Bitmap.createBitmap(2 * W + GAP + 2 * PAD, H + 2 * PAD, Bitmap.Config.ARGB_8888);
    Canvas g = new Canvas(out);
    // couleurs plus vives que dans l'app, et intensité relative au muscle le plus travaillé : lisible de loin, sur 7 comme sur 30 jours
    double top = 1;
    for (double n : vol.values()) top = Math.max(top, n);
    int ink = dark ? 0xeceef2 : 0x16181d, x = PAD;
    for (String side : new String[] {"front", "back"}) {
      part(c, g, side, "contour", (dark ? 0x9aa0ac : 0x5f6571) | 0x8c000000, x);
      part(c, g, side, "fond", c.getColor(dark ? R.color.w_dark : R.color.w_light), x);
      part(c, g, side, "neutre", ink | 0x12000000, x);
      for (Iterator<String> k = types.keys(); k.hasNext(); ) {
        String m = k.next();
        Double n = vol.get(m);
        if (n == null) { part(c, g, side, m, ink | 0x12000000, x); continue; }
        int rgb = vivid(types.getString(m), dark);
        // halo : ombre floue du muscle, puis le muscle
        Bitmap one = Bitmap.createBitmap(out.getWidth(), out.getHeight(), Bitmap.Config.ARGB_8888);
        if (!part(c, new Canvas(one), side, m, 0xff000000 | rgb, x)) continue;
        Paint blur = new Paint(), p = new Paint(Paint.ANTI_ALIAS_FLAG);
        blur.setMaskFilter(new BlurMaskFilter(16, BlurMaskFilter.Blur.NORMAL));
        int[] at = new int[2];
        Bitmap glow = one.extractAlpha(blur, at);
        p.setColor(rgb | (dark ? 0xc0000000 : 0x80000000));
        g.drawBitmap(glow, at[0], at[1], p);
        p.setColor(0xff000000);
        p.setAlpha((int) (255 * (.6 + .4 * n / top)));
        g.drawBitmap(one, 0, 0, p);
        glow.recycle();
        one.recycle();
      }
      x += W + GAP;
    }
    return out;
  }

  /** Dessine une partie du corps ; faux si elle n'existe pas de ce côté. */
  private static boolean part(Context c, Canvas g, String side, String name, int argb, int x) {
    int id = c.getResources().getIdentifier("corps_" + side + "_" + name, "drawable", c.getPackageName());
    if (id == 0) return false;
    Drawable d = c.getDrawable(id).mutate();
    d.setBounds(x, PAD, x + W, PAD + H);
    d.setTint(argb);
    d.draw(g);
    return true;
  }
}
