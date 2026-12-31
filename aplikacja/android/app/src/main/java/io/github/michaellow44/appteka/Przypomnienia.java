package io.github.michaellow44.appteka;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.service.notification.StatusBarNotification;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Przypomnienia bez otwierania apki i bez internetu.
 * Apka zapisuje tu listę [{id, date: "RRRR-MM-DD", title, grupa}]. W jednej grupie (ten sam lek i ta sama sprawa)
 * na pasku jest zawsze najwyżej jedno powiadomienie: najnowsze. W telefonie ustawiony jest zawsze jeden budzik:
 * na najbliższe przypomnienie. Gdy zadzwoni, pokazujemy wszystko, co już minęło i nie było pokazane,
 * i ustawiamy następny. Dzięki temu nic nie ginie, gdy telefon był wyłączony o godzinie przypomnienia.
 */
final class Przypomnienia {

    static final int GODZINA = 9;
    static final String KANAL = "przypomnienia";
    static final String AKCJA_BUDZIK = "io.github.michaellow44.appteka.BUDZIK";
    static final String AKCJA_PROBA = "io.github.michaellow44.appteka.PROBA";
    private static final String ID = "appteka.id";
    private static final String TAG_PROBA = "proba";

    private Przypomnienia() {}

    private static SharedPreferences pamiec(Context c) {
        return c.getSharedPreferences("przypomnienia", Context.MODE_PRIVATE);
    }

    static synchronized void zapisz(Context c, JSONArray lista) {
        pamiec(c).edit().putString("lista", lista.toString()).apply();
        Set<String> aktualne = new HashSet<>();
        for (int i = 0; i < lista.length(); i++) {
            JSONObject e = lista.optJSONObject(i);
            if (e != null) aktualne.add(e.optString("id"));
        }
        // sprawa załatwiona (np. lek wykupiony): stare powiadomienie znika z paska
        for (StatusBarNotification n : menedzer(c).getActiveNotifications()) {
            String tag = n.getTag();
            String id = n.getNotification().extras.getString(ID, tag);
            if (tag != null && !tag.equals(TAG_PROBA) && !aktualne.contains(id)) menedzer(c).cancel(tag, n.getId());
        }
        sprawdz(c);
    }

    /** Pokazuje zaległe przypomnienia i ustawia budzik na najbliższe następne. */
    static synchronized void sprawdz(Context c) {
        JSONArray lista;
        try {
            lista = new JSONArray(pamiec(c).getString("lista", "[]"));
        } catch (JSONException e) {
            return;
        }
        boolean zgoda = zgoda(c);
        Set<String> pokazane = new HashSet<>(pamiec(c).getStringSet("pokazane", new HashSet<>()));
        Map<String, JSONObject> nowe = new LinkedHashMap<>();
        long teraz = System.currentTimeMillis(), nastepny = Long.MAX_VALUE;
        for (int i = 0; i < lista.length(); i++) {
            JSONObject e = lista.optJSONObject(i);
            if (e == null) continue;
            String id = e.optString("id");
            long kiedy;
            try {
                kiedy = LocalDate.parse(e.optString("date")).atTime(GODZINA, 0).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli();
            } catch (RuntimeException zlaData) {
                continue;
            }
            if (kiedy > teraz) nastepny = Math.min(nastepny, kiedy);
            else if (zgoda && pokazane.add(id)) {
                nowe.merge(e.optString("grupa", id), e, (a, b) -> b.optString("date").compareTo(a.optString("date")) >= 0 ? b : a);
            }
        }
        nowe.forEach((grupa, e) -> pokaz(c, grupa, e.optString("id"), e.optString("title")));
        // id kończy się datą; wpisy starsze niż rok nie są już potrzebne
        String rokTemu = LocalDate.now().minusYears(1).toString();
        pokazane.removeIf(id -> id.length() >= 10 && id.substring(id.length() - 10).compareTo(rokTemu) < 0);
        pamiec(c).edit().putStringSet("pokazane", pokazane).apply();

        PendingIntent budzik = zdarzenie(c, AKCJA_BUDZIK);
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (nastepny == Long.MAX_VALUE) am.cancel(budzik);
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, nastepny, budzik);
    }

    /** Próbne powiadomienie za około minutę, tą samą drogą co prawdziwe. */
    static void proba(Context c) {
        c.getSystemService(AlarmManager.class)
            .setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + 60_000, zdarzenie(c, AKCJA_PROBA));
    }

    static void pokazProbe(Context c) {
        if (zgoda(c)) pokaz(c, TAG_PROBA, TAG_PROBA, "To jest próba. Powiadomienia działają.");
    }

    static boolean zgoda(Context c) {
        utworzKanal(c);
        NotificationChannel k = menedzer(c).getNotificationChannel(KANAL);
        return NotificationManagerCompat.from(c).areNotificationsEnabled() && k.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    private static NotificationManager menedzer(Context c) {
        return c.getSystemService(NotificationManager.class);
    }

    private static void utworzKanal(Context c) {
        NotificationChannel k = new NotificationChannel(KANAL, "Przypomnienia o lekach", NotificationManager.IMPORTANCE_HIGH);
        k.setDescription("Wykupienie leku, wizyta, kończąca się recepta");
        menedzer(c).createNotificationChannel(k);
    }

    private static PendingIntent zdarzenie(Context c, String akcja) {
        Intent i = new Intent(c, PrzypomnieniaReceiver.class).setAction(akcja);
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void pokaz(Context c, String tag, String id, String tekst) {
        Bundle dane = new Bundle();
        dane.putString(ID, id);
        Intent otworz = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        Notification n = new NotificationCompat.Builder(c, KANAL)
            .setSmallIcon(R.drawable.ic_powiadomienie)
            .setColor(0xFF1F8A5B)
            .setContentTitle("Appteka")
            .setContentText(tekst)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(tekst))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
            .setAutoCancel(true)
            .addExtras(dane)
            .setContentIntent(PendingIntent.getActivity(c, 0, otworz, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
            .build();
        menedzer(c).notify(tag, 1, n);
    }
}
