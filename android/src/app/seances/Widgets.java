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
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.text.SpannableString;
import android.text.style.TypefaceSpan;
import android.util.DisplayMetrics;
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
      // les deux périodes sont dessinées d'avance : passer de l'une à l'autre est immédiat
      body(c, v, R.id.b7, d, 7);
      body(c, v, R.id.b30, d, 30);
      String a = d.getString("days"), b = d.optString("days30", "30");
      period(c, v, a, b, prefs(c).getInt("p" + id, 30));
      if (Build.VERSION.SDK_INT >= 31) {
        // modifiable : Android y ajoute l'état de l'interrupteur
        v.setOnCheckedChangeResponse(R.id.pick, RemoteViews.RemoteResponse.fromPendingIntent(PendingIntent.getBroadcast(c, id * 100, choice(c, id, a, b),
            PendingIntent.FLAG_MUTABLE | PendingIntent.FLAG_UPDATE_CURRENT)));
        v.setContentDescription(R.id.pick, a + " / " + b);
      } else for (int days : new int[] {7, 30}) v.setOnClickPendingIntent(days == 7 ? R.id.d7 : R.id.d30, PendingIntent.getBroadcast(c, id * 100 + days,
          choice(c, id, a, b).putExtra("days", days), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
      show(v, R.id.head, h >= 150 && w >= 156);
      v.setContentDescription(R.id.body, d.getString("worked"));
      return v;
    }

    private static Intent choice(Context c, int id, String a, String b) {
      return new Intent(c, Muscles.class).setAction(PERIOD).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id).putExtra("a", a).putExtra("b", b);
    }

    private static void body(Context c, RemoteViews v, int view, JSONObject d, int days) throws JSONException {
      Map<String, Double> vol = new HashMap<>();
      JSONArray s = d.getJSONArray("s");
      for (int i = 0; i < s.length(); i++) {
        long ago = ago(s.getJSONObject(i).getString("d"));
        if (ago >= 0 && ago < days) add(vol, s.getJSONObject(i).getJSONObject("v"));
      }
      JSONObject types = d.getJSONObject("mt");
      image(c, v, view, dark -> draw(c, types, vol, dark));
    }

    /** Tout ce qui change avec la période : la pastille, les textes, le corps montré (fondu dans la mise en page). */
    private static void period(Context c, RemoteViews v, String a, String b, int days) {
      if (Build.VERSION.SDK_INT >= 31) v.setCompoundButtonChecked(R.id.pick, days == 30);
      label(c, v, R.id.d7, a, days == 7);
      label(c, v, R.id.d30, b, days == 30);
      v.setDisplayedChild(R.id.body, days == 30 ? 1 : 0);
      v.setOnClickPendingIntent(android.R.id.background, open(c, days == 30 ? "recap30" : "recap", days == 30 ? 15 : 11));
    }

    private static void label(Context c, RemoteViews v, int view, String text, boolean on) {
      SpannableString s = new SpannableString(text);
      if (on) s.setSpan(new TypefaceSpan("sans-serif-medium"), 0, text.length(), 0);
      v.setTextViewText(view, s);
      int color = on ? R.color.w_ink : R.color.w_glass_mute;
      if (Build.VERSION.SDK_INT >= 31) v.setColor(view, "setTextColor", color);
      else {
        v.setTextColor(view, c.getColor(color));
        v.setInt(view, "setBackgroundResource", on ? R.drawable.w_thumb : 0);
      }
    }

    @Override public void onReceive(Context c, Intent i) {
      if (!PERIOD.equals(i.getAction())) { super.onReceive(c, i); return; }
      int id = i.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0);
      int days = Build.VERSION.SDK_INT >= 31 ? i.getBooleanExtra(RemoteViews.EXTRA_CHECKED, true) ? 30 : 7 : i.getIntExtra("days", 30);
      prefs(c).edit().putInt("p" + id, days).commit();
      // mise à jour partielle : rien n'est redessiné, les animations ne sont pas coupées
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.w_muscles);
      period(c, v, i.getStringExtra("a"), i.getStringExtra("b"), days);
      AppWidgetManager.getInstance(c).partiallyUpdateAppWidget(id, v);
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
      String name = p.getString("name");
      image(c, v, R.id.title, dark -> title(c, name, color(type, dark), true));
      v.setContentDescription(R.id.title, name);
      v.setTextViewText(R.id.since, p.isNull("last") ? p.getString("s0") : count(p, "s", (int) Math.max(0, ago(p.getString("last")))));
      JSONArray x = p.getJSONArray("x");
      // l'en-tête et les marges prennent environ 92 dp, une ligne au moins 30
      int room = Math.min(x.length(), (h - 92) / 30);
      StringBuilder all = new StringBuilder();
      for (int i = 0; i < ROWS.length; i++) {
        show(v, ROWS[i], i < room);
        if (i >= x.length()) continue;
        JSONArray e = x.optJSONArray(i); // une simple chaîne dans les données d'avant la 1.8
        String ex = e == null ? x.getString(i) : e.getString(0);
        all.append(i > 0 ? ", " : "").append(ex);
        v.setInt(TICKS[i], "setBackgroundResource", tick);
        v.setTextViewText(NAMES[i], ex);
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
      // le nombre en grand dans la police de l'app, puis le reste de la phrase
      String text = count(d, "w", n), num = String.valueOf(n);
      boolean lead = text.startsWith(num + " ");
      show(v, R.id.num, lead);
      if (lead) image(c, v, R.id.num, dark -> title(c, num, dark ? 0xffffffff : 0xff16181d, false));
      v.setTextViewText(R.id.title, lead ? text.substring(num.length() + 1) : text);
      v.setContentDescription(R.id.head, text);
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
      p.setColor(dark ? 0x40ffffff : 0x2e000000);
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
        int sport = 0;
        JSONArray s = d.getJSONArray("s");
        for (int i = 0; i < s.length(); i++) if (ago(s.getJSONObject(i).getString("d")) == 0) sport += s.getJSONObject(i).optInt("k");
        // avec Band 10 : repos + activité mesurée, sport déjà compris (même calcul que dayOf dans calories.js)
        int rest = k.optInt("rest"), active = rest > 0 ? Band10.today(c) : -1;
        int n = active < 0 ? k.getInt("base") + sport : rest + Math.max(active, sport);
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
      q.setColor(dark ? 0xffd0cfcb : 0xff3f444d);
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
  static void refresh(Context c) { refresh(c, ALL); }
  /** Band 10 a envoyé des mesures : les autres widgets n'en dépendent pas. */
  static void refreshKcal(Context c) { refresh(c, Kcal.class); }
  private static void refresh(Context c, Class<?>... which) {
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    if (m == null) return;
    for (Class<?> k : which) {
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

  /** Les mêmes couleurs vives que dans res/values et values-night (widgets.xml), plus le vert du cardio. */
  private static int color(String type, boolean dark) {
    switch (type) {
      case "push": return dark ? 0xffff4d42 : 0xfff2382d;
      case "pull": return dark ? 0xff3fa9ff : 0xff1f86f5;
      case "legs": return dark ? 0xffffc02b : 0xffffb000;
      default: return dark ? 0xff45d483 : 0xff22a85a;
    }
  }

  /** Un titre ou un nombre dans la police de l'app, cadré au plus juste ; « deep » garde la place des lettres qui descendent. */
  private static Bitmap title(Context c, String text, int color, boolean deep) {
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setTypeface(c.getResources().getFont(R.font.chiffres));
    p.setTextSize(120);
    p.setColor(color);
    Rect r = new Rect();
    p.getTextBounds("0", 0, 1, r);
    Bitmap b = Bitmap.createBitmap((int) Math.ceil(p.measureText(text)) + 4, r.height() + (deep ? 30 : 2), Bitmap.Config.ARGB_8888);
    new Canvas(b).drawText(text, 0, 1 - r.top, p);
    return b;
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

  private static final int W = 288, H = 564, GAP = 27, PAD = 10;

  private static Bitmap draw(Context c, JSONObject types, Map<String, Double> vol, boolean dark) throws JSONException {
    Bitmap out = Bitmap.createBitmap(2 * W + GAP + 2 * PAD, H + 2 * PAD, Bitmap.Config.ARGB_8888);
    Canvas g = new Canvas(out);
    // couleurs pleines, sans dégradé selon le volume : à cette taille, seul « travaillé ou non » se lit
    int grey = dark ? 0xff5e5c59 : 0xffcdcfd4;
    Map<String, Bitmap> layers = new HashMap<>(); // un calque par couleur
    for (int n = 0; n < 2; n++) {
      String side = n == 0 ? "front" : "back";
      int x = PAD + n * (W + GAP);
      part(c, g, side, "contour", dark ? 0xffb9b7b2 : 0xff70757f, x);
      part(c, g, side, "fond", dark ? 0xff2b2a28 : 0xffffffff, x);
      part(c, g, side, "neutre", grey, x);
      for (Iterator<String> k = types.keys(); k.hasNext(); ) {
        String m = k.next(), type = types.getString(m);
        if (!vol.containsKey(m)) { part(c, g, side, m, grey, x); continue; }
        Bitmap layer = layers.get(type);
        if (layer == null) layers.put(type, layer = Bitmap.createBitmap(out.getWidth(), out.getHeight(), Bitmap.Config.ARGB_8888));
        part(c, new Canvas(layer), side, m, color(type, dark), x);
      }
    }
    // muscles épaissis d'un pixel tout autour, pour affiner les traits sombres entre eux
    Paint p = new Paint(Paint.FILTER_BITMAP_FLAG);
    for (Bitmap b : layers.values()) {
      for (int a = 0; a < 8; a++) g.drawBitmap(b, 1.1f * (float) Math.cos(a * Math.PI / 4), 1.1f * (float) Math.sin(a * Math.PI / 4), p);
      g.drawBitmap(b, 0, 0, p);
      b.recycle();
    }
    // quatre dessins par widget : Android refuse au-delà d'une fois et demie l'écran
    DisplayMetrics m = c.getResources().getDisplayMetrics();
    double k = Math.sqrt(1.2 * m.widthPixels * m.heightPixels / (4. * out.getWidth() * out.getHeight()));
    return k >= 1 ? out : Bitmap.createScaledBitmap(out, (int) (out.getWidth() * k), (int) (out.getHeight() * k), true);
  }

  /** Dessine une partie du corps ; faux si elle n'existe pas de ce côté. */
  private static boolean part(Context c, Canvas g, String side, String name, int argb, int x) {
    int id = c.getResources().getIdentifier("corps_" + side + "_" + name, "drawable", c.getPackageName());
    if (id == 0) return false;
    Drawable d = c.getDrawable(id).mutate();
    d.setBounds(x - PAD, 0, x + W + PAD, H + 2 * PAD); // le dessin a la même marge, pour ne pas couper le contour
    d.setTint(argb);
    d.draw(g);
    return true;
  }
}
