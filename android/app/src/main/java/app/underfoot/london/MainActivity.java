package app.underfoot.london;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PicturesPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
