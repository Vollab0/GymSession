package app.seances;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Affiche à l'heure dite les rappels calculés par l'interface (coach.js). Une seule alarme à la fois : la prochaine. */
public class Reminders extends BroadcastReceiver {
  static final String TYPE = "type";
  private static final String CHANNEL = "rappels";
  /** Un rappel manqué (téléphone éteint) n'est montré que s'il date de moins de 3 heures. */
  private static final long LATE = 3 * 3600_000L;

  @Override public void onReceive(Context c, Intent intent) {
    run(c);
    Widgets.refresh(c); // heure, fuseau ou version changés
  }

  static synchronized void set(Context c, String json, String channel) {
    prefs(c).edit().putString("plan", json).putString("channel", channel).commit();
    run(c);
  }

  private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("rappels", Context.MODE_PRIVATE); }

  /** Heure locale du téléphone, pour rester juste après un changement de fuseau. */
  private static long at(JSONObject r) throws JSONException {
    return LocalDateTime.parse(r.getString("at")).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli();
  }

  /** Montre le dernier rappel échu, retire tous les échus et programme le suivant. */
  private static synchronized void run(Context c) {
    long now = System.currentTimeMillis();
    JSONArray rest = new JSONArray();
    JSONObject due = null;
    long next = 0;
    try {
      JSONArray plan = new JSONArray(prefs(c).getString("plan", "[]"));
      for (int i = 0; i < plan.length(); i++) {
        JSONObject r = plan.getJSONObject(i);
        long t = at(r);
        if (t <= now) { if (now - t < LATE) due = r; }
        else { rest.put(r); if (next == 0 || t < next) next = t; }
      }
      prefs(c).edit().putString("plan", rest.toString()).commit();
      if (due != null) show(c, due.getString("title"), due.getString("text"), due.getString(TYPE), prefs(c).getString("channel", "Gym Session"));
    } catch (JSONException | RuntimeException e) { next = 0; }
    PendingIntent alarm = PendingIntent.getBroadcast(c, 0, new Intent(c, Reminders.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    AlarmManager am = c.getSystemService(AlarmManager.class);
    // alarme exacte : une alarme approximative à deux jours peut arriver plus d'un jour en retard
    if (next == 0) am.cancel(alarm);
    else if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, alarm);
    else am.setWindow(AlarmManager.RTC_WAKEUP, next, 600_000L, alarm);
  }

  static boolean allowed(Context c) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    NotificationChannel ch = nm.getNotificationChannel(CHANNEL);
    return nm.areNotificationsEnabled() && (ch == null || ch.getImportance() != NotificationManager.IMPORTANCE_NONE);
  }

  static void show(Context c, String title, String text, String type, String channel) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel(CHANNEL, channel, NotificationManager.IMPORTANCE_DEFAULT));
    Intent open = new Intent(c, MainActivity.class).putExtra(TYPE, type).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    nm.notify(1, new Notification.Builder(c, CHANNEL)
        .setSmallIcon(R.drawable.notif).setColor(c.getColor(R.color.accent))
        .setContentTitle(title).setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text))
        .setContentIntent(PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT))
        .setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER).build());
  }
}
