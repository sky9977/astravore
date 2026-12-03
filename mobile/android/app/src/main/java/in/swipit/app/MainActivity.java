package in.swipit.app;

import android.graphics.Color;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Swipit is always dark: black bars with white icons, whatever the phone's own theme is.
        EdgeToEdge.enable(this, SystemBarStyle.dark(Color.BLACK), SystemBarStyle.dark(Color.BLACK));
    }
}
