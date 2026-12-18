package it.quaderno.app;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Ponte tra la UI web (Impostazioni) e l'aggiornamento nativo:
 * versione installata, controllo manuale e interruttore degli avvisi.
 */
@CapacitorPlugin(name = "QuadernoUpdater")
public class UpdaterPlugin extends Plugin {

    @PluginMethod
    public void getState(PluginCall call) {
        JSObject result = new JSObject();
        result.put("versionName", Updater.installedName(getContext()));
        result.put("versionCode", Updater.installedCode(getContext()));
        result.put("autoCheck", Updater.autoCheck(getContext()));
        call.resolve(result);
    }

    @PluginMethod
    public void checkNow(PluginCall call) {
        getActivity().runOnUiThread(() -> MainUpdates.checkForUpdate(getActivity(), true));
        call.resolve();
    }

    @PluginMethod
    public void setAutoCheck(PluginCall call) {
        Boolean enabled = call.getBoolean("enabled", true);
        Updater.setAutoCheck(getContext(), enabled != null && enabled);
        JSObject result = new JSObject();
        result.put("autoCheck", Updater.autoCheck(getContext()));
        call.resolve(result);
    }
}
