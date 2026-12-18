package it.quaderno.app;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(UpdaterPlugin.class);
        super.onCreate(savedInstanceState);
        // Controllo aggiornamenti ogni 12 ore (se l'avviso è acceso).
        Updater.schedule(this);
        if (Build.VERSION.SDK_INT >= 33
                && ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                    this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 4402);
        }
        // «Novità» una volta sola dopo un aggiornamento.
        MainUpdates.showNewsAfterUpdate(this);
        handleUpdateIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleUpdateIntent(intent);
    }

    /** Tocco sulla notifica di nuova versione: apre subito il controllo. */
    private void handleUpdateIntent(Intent intent) {
        if (intent != null && intent.getBooleanExtra(Updater.EXTRA_UPDATE, false)) {
            intent.removeExtra(Updater.EXTRA_UPDATE);
            MainUpdates.checkForUpdate(this, true);
        }
    }
}
