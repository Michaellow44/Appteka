package io.github.michaellow44.appteka;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/**
 * Aktualizacja apki bez sklepu (w JS: Capacitor.Plugins.Aktualizacja).
 * Na stronie Appteki leżą wersja.json {kod, wersja, opis, sha256} i Appteka.apk. Instalację zawsze potwierdza
 * użytkownik, a Android przyjmie tylko plik podpisany tym samym kluczem co zainstalowana apka.
 */
@CapacitorPlugin(name = "Aktualizacja")
public class AktualizacjaPlugin extends Plugin {

    private final ExecutorService watek = Executors.newSingleThreadExecutor();

    @PluginMethod
    public void sprawdz(PluginCall call) {
        watek.execute(() -> {
            try {
                PackageInfo moja = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
                JSObject wynik = new JSObject().put("moja", moja.versionName).put("jest", false);
                try {
                    JSONObject n = opis();
                    wynik.put("jest", n.getLong("kod") > PackageInfoCompat.getLongVersionCode(moja));
                    wynik.put("wersja", n.getString("wersja")).put("opis", n.optString("opis"));
                } catch (Exception brakSieci) {
                    wynik.put("blad", true);
                }
                call.resolve(wynik);
            } catch (PackageManager.NameNotFoundException e) {
                call.reject("brak informacji o wersji", e);
            }
        });
    }

    /** Pobiera nową wersję i otwiera systemowe pytanie o instalację. Wynik: {stan: "instalacja" | "brakZgody"}. */
    @PluginMethod
    public void zainstaluj(PluginCall call) {
        if (getContext().getPackageManager().canRequestPackageInstalls()) pobierz(call);
        else startActivityForResult(
            call,
            new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName())),
            "poZgodzie"
        );
    }

    @ActivityCallback
    private void poZgodzie(PluginCall call, ActivityResult wynik) {
        if (call == null) return;
        if (getContext().getPackageManager().canRequestPackageInstalls()) pobierz(call);
        else call.resolve(new JSObject().put("stan", "brakZgody"));
    }

    private void pobierz(PluginCall call) {
        watek.execute(() -> {
            try {
                String suma = opis().getString("sha256");
                File plik = new File(getContext().getCacheDir(), "Appteka.apk");
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                try (InputStream in = otworz("Appteka.apk"); OutputStream out = new FileOutputStream(plik)) {
                    byte[] b = new byte[65536];
                    for (int n; (n = in.read(b)) > 0; ) {
                        out.write(b, 0, n);
                        md.update(b, 0, n);
                    }
                }
                StringBuilder hex = new StringBuilder();
                for (byte x : md.digest()) hex.append(String.format("%02x", x));
                if (!hex.toString().equals(suma)) throw new IOException("plik niekompletny");
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", plik);
                Activity a = getActivity();
                a.runOnUiThread(() -> {
                    a.startActivity(
                        new Intent(Intent.ACTION_VIEW)
                            .setDataAndType(uri, "application/vnd.android.package-archive")
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    );
                    call.resolve(new JSObject().put("stan", "instalacja"));
                });
            } catch (Exception e) {
                call.reject("Nie udało się pobrać aktualizacji", e);
            }
        });
    }

    private JSONObject opis() throws Exception {
        try (InputStream in = otworz("wersja.json")) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] b = new byte[4096];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return new JSONObject(new String(out.toByteArray(), StandardCharsets.UTF_8));
        }
    }

    private InputStream otworz(String plik) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(getContext().getString(R.string.aktualizacja_adres) + plik).openConnection();
        c.setConnectTimeout(15_000);
        c.setReadTimeout(30_000);
        c.setUseCaches(false);
        if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
        return c.getInputStream();
    }
}
