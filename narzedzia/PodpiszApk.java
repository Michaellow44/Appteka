// Podpisuje APK stałym kluczem Appteki. Bez tego samego klucza telefon nie przyjmie aktualizacji.
// Klucz NIE jest w repozytorium (repo jest publiczne). Użycie i pobranie apksig.jar: aplikacja/README.md.
//   java -cp apksig.jar narzedzia/PodpiszApk.java klucz.jks plik_z_haslem niepodpisana.apk Appteka.apk
import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;
import java.io.*;
import java.nio.file.*;
import java.security.*;
import java.security.cert.X509Certificate;
import java.util.*;

public class PodpiszApk {
    public static void main(String[] a) throws Exception {
        char[] haslo = Files.readString(Path.of(a[1])).trim().toCharArray();
        KeyStore ks = KeyStore.getInstance("PKCS12");
        try (InputStream in = new FileInputStream(a[0])) { ks.load(in, haslo); }
        String alias = ks.aliases().nextElement();
        var podpis = new ApkSigner.SignerConfig.Builder("APPTEKA", (PrivateKey) ks.getKey(alias, haslo),
            List.of((X509Certificate) ks.getCertificate(alias))).build();
        new ApkSigner.Builder(List.of(podpis)).setInputApk(new File(a[2])).setOutputApk(new File(a[3]))
            .setV1SigningEnabled(false).setV2SigningEnabled(true).setV3SigningEnabled(true).build().sign();
        var w = new ApkVerifier.Builder(new File(a[3])).build().verify();
        if (!w.isVerified()) throw new IllegalStateException("Podpis niepoprawny: " + w.getErrors());
        byte[] odcisk = MessageDigest.getInstance("SHA-256").digest(w.getSignerCertificates().get(0).getEncoded());
        System.out.println("Podpisane. Odcisk klucza SHA-256: " + HexFormat.of().formatHex(odcisk));
    }
}
