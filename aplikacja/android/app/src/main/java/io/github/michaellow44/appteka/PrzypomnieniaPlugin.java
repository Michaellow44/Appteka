package io.github.michaellow44.appteka;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Most między index.html a przypomnieniami w telefonie (w JS: Capacitor.Plugins.Przypomnienia). */
@CapacitorPlugin(
    name = "Przypomnienia",
    permissions = @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "powiadomienia")
)
public class PrzypomnieniaPlugin extends Plugin {

    @PluginMethod
    public void ustaw(PluginCall call) {
        JSArray lista = call.getArray("lista");
        if (lista == null) {
            call.reject("brak listy");
            return;
        }
        Przypomnienia.zapisz(getContext(), lista);
        call.resolve();
    }

    /** stan: "tak" (włączone), "pytaj" (można poprosić o zgodę), "nie" (wyłączone w ustawieniach telefonu) */
    @PluginMethod
    public void stan(PluginCall call) {
        String stan = "nie";
        if (Przypomnienia.zgoda(getContext())) stan = "tak";
        else if (Build.VERSION.SDK_INT >= 33) {
            PermissionState p = getPermissionState("powiadomienia");
            if (p == PermissionState.PROMPT || p == PermissionState.PROMPT_WITH_RATIONALE) stan = "pytaj";
        }
        call.resolve(new JSObject().put("stan", stan));
    }

    @PluginMethod
    public void popros(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && !Przypomnienia.zgoda(getContext())) requestPermissionForAlias("powiadomienia", call, "poZgodzie");
        else stan(call);
    }

    @PermissionCallback
    private void poZgodzie(PluginCall call) {
        stan(call);
    }

    @PluginMethod
    public void ustawienia(PluginCall call) {
        getActivity()
            .startActivity(
                new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName())
            );
        call.resolve();
    }

    @PluginMethod
    public void proba(PluginCall call) {
        Przypomnienia.proba(getContext());
        call.resolve();
    }
}
