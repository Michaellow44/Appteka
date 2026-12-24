package io.github.michaellow44.appteka;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Budzik oraz zdarzenia systemu (start telefonu, zmiana godziny lub strefy, aktualizacja apki). */
public class PrzypomnieniaReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (Przypomnienia.AKCJA_PROBA.equals(intent.getAction())) Przypomnienia.pokazProbe(context);
        else Przypomnienia.sprawdz(context);
    }
}
