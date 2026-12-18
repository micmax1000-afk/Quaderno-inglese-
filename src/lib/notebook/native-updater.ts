import { Capacitor, registerPlugin } from "@capacitor/core";

/**
 * Ponte con l'aggiornamento nativo Android (plugin QuadernoUpdater):
 * controllo delle GitHub Releases, download e installazione dell'APK.
 * Nel browser non esiste: lì resta il controllo versione via version.json.
 */
export interface NativeUpdaterState {
  versionName: string;
  versionCode: number;
  autoCheck: boolean;
}

interface QuadernoUpdaterPlugin {
  getState(): Promise<NativeUpdaterState>;
  checkNow(): Promise<void>;
  setAutoCheck(options: { enabled: boolean }): Promise<{ autoCheck: boolean }>;
}

const QuadernoUpdater = registerPlugin<QuadernoUpdaterPlugin>("QuadernoUpdater");

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

/** Stato dell'updater nativo, oppure null fuori dall'app Android. */
export async function nativeUpdaterState(): Promise<NativeUpdaterState | null> {
  if (!isNativeApp()) return null;
  try {
    return await QuadernoUpdater.getState();
  } catch {
    return null;
  }
}

/** Apre il controllo aggiornamenti nativo (dialogo con note e «Aggiorna»). */
export async function nativeCheckForUpdate(): Promise<boolean> {
  if (!isNativeApp()) return false;
  try {
    await QuadernoUpdater.checkNow();
    return true;
  } catch {
    return false;
  }
}

/** Accende/spegne l'avviso automatico ogni 12 ore. Null se non disponibile. */
export async function nativeSetAutoCheck(enabled: boolean): Promise<boolean | null> {
  if (!isNativeApp()) return null;
  try {
    const result = await QuadernoUpdater.setAutoCheck({ enabled });
    return result.autoCheck;
  } catch {
    return null;
  }
}
