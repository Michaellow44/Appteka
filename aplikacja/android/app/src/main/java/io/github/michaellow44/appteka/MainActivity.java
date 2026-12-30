package io.github.michaellow44.appteka;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PrzypomnieniaPlugin.class);
        registerPlugin(AktualizacjaPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
