import { useEffect, useRef, useState } from "react";
import { LEVELS, type Level } from "@/lib/notebook/types";
import { NVIDIA_MODEL_PRESETS, OPENROUTER_MODEL_PRESETS, modelOptions, readApiKey, readNvidiaKey, readNvidiaModel, readOpenRouterModel, readTutorApi, writeApiKey, writeNvidiaKey, writeNvidiaModel, writeOpenRouterModel, writeTutorApi, type ModelPreset, type TutorApi } from "@/lib/notebook/api-key";
import { fetchNvidiaModels, fetchOpenRouterModels, mergeLiveModels } from "@/lib/notebook/model-catalog";
import { APK_PAGE_URL, APP_VERSION, checkForUpdate } from "@/lib/notebook/update-check";
import {
  nativeCheckForUpdate,
  nativeSetAutoCheck,
  nativeUpdaterState,
  type NativeUpdaterState,
} from "@/lib/notebook/native-updater";
import { useNotebook } from "@/lib/notebook/store";
import { testProviderConnection } from "@/lib/notebook/nvidia";
import { Chip, Panel, QuietButton } from "./ui";

export function SettingsScreen() {
  const settings = useNotebook((s) => s.settings);
  const stats = useNotebook((s) => s.stats);
  const cards = useNotebook((s) => s.cards);
  const writings = useNotebook((s) => s.writings);
  const errors = useNotebook((s) => s.errors);
  const drafts = useNotebook((s) => s.drafts);
  const patchSettings = useNotebook((s) => s.patchSettings);
  const replaceAll = useNotebook((s) => s.replaceAll);
  const reset = useNotebook((s) => s.reset);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [apiDraft, setApiDraft] = useState("");
  const [apiSaved, setApiSaved] = useState(false);
  const [apiModel, setApiModel] = useState("");
  const [apiNote, setApiNote] = useState("");
  const [nvDraft, setNvDraft] = useState("");
  const [nvSaved, setNvSaved] = useState(false);
  const [nvModel, setNvModel] = useState("");
  const [nvNote, setNvNote] = useState("");
  const [tutorApi, setTutorApi] = useState<TutorApi>("nvidia");
  const [testingOr, setTestingOr] = useState(false);
  const [testingNv, setTestingNv] = useState(false);
  const [orLive, setOrLive] = useState<ModelPreset[] | null>(null);
  const [nvLive, setNvLive] = useState<ModelPreset[] | null>(null);
  const [orStatus, setOrStatus] = useState<"carico" | "live" | "offline">("carico");
  const [nvStatus, setNvStatus] = useState<"carico" | "live" | "offline">("carico");
  const [orManual, setOrManual] = useState("");
  const [nvManual, setNvManual] = useState("");
  const [updateStatus, setUpdateStatus] = useState<"controllo" | "aggiornata" | "nuova" | "offline">("controllo");
  const [updateLatest, setUpdateLatest] = useState("");
  const [nativeUpdate, setNativeUpdate] = useState<NativeUpdaterState | null>(null);

  // Nell'app Android l'aggiornamento è nativo (GitHub Releases): leggo
  // versione/build installati e stato dell'avviso automatico.
  useEffect(() => {
    void nativeUpdaterState().then(setNativeUpdate);
  }, []);

  useEffect(() => {
    setApiSaved(Boolean(readApiKey()));
    setApiModel(readOpenRouterModel());
    setNvSaved(Boolean(readNvidiaKey()));
    setNvModel(readNvidiaModel());
    setTutorApi(readTutorApi());
  }, []);

  async function refreshOpenRouter() {
    setOrStatus("carico");
    try {
      setOrLive(await fetchOpenRouterModels());
      setOrStatus("live");
    } catch {
      setOrLive(null);
      setOrStatus("offline");
    }
  }

  async function refreshNvidia() {
    setNvStatus("carico");
    try {
      setNvLive(await fetchNvidiaModels());
      setNvStatus("live");
    } catch {
      setNvLive(null);
      setNvStatus("offline");
    }
  }

  // La lista modelli è live: all'apertura scarico i cataloghi, con i
  // preset consigliati come ripiego se non c'è rete.
  useEffect(() => {
    void refreshOpenRouter();
    void refreshNvidia();
  }, []);

  // Controllo versione: se su main c'è una versione più nuova, avviso.
  // Senza rete il controllo non parte e non succede niente.
  useEffect(() => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setUpdateStatus("offline");
      return;
    }
    let cancelled = false;
    void checkForUpdate().then((latest) => {
      if (cancelled) return;
      if (latest) {
        setUpdateLatest(latest);
        setUpdateStatus("nuova");
      } else {
        setUpdateStatus("aggiornata");
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const apiOptions = modelOptions(
    mergeLiveModels(OPENROUTER_MODEL_PRESETS, orLive ?? []),
    apiModel,
  );
  const nvOptions = modelOptions(
    mergeLiveModels(NVIDIA_MODEL_PRESETS, nvLive ?? []),
    nvModel,
  );
  const apiSelected = apiOptions.find((preset) => preset.id === apiModel);
  const nvSelected = nvOptions.find((preset) => preset.id === nvModel);

  function download(filename: string, contents: string, type: string) {
    const blob = new Blob([contents], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const payload = {
      schema: 1,
      settings,
      cards,
      stats,
      writings,
      errors,
      drafts,
      provider: {
        tutorApi: readTutorApi(),
        openRouterModel: readOpenRouterModel(),
        nvidiaModel: readNvidiaModel(),
      },
      exportedAt: new Date().toISOString(),
    };
    download("quaderno.json", JSON.stringify(payload, null, 2), "application/json");
    setMessage("File pronto. Tienilo: è l'unica copia fuori da questo dispositivo.");
  }

  function exportAnki() {
    const rows = ["English\tItalian\tExample"];
    for (const card of cards) rows.push(`${card.en}\t${card.it}\t${card.example}`);
    download("quaderno-anki.txt", rows.join("\n"), "text/plain");
    setMessage("Testo separato da tabulazioni, da importare in Anki.");
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text()) as unknown;
      const error = replaceAll(raw);
      if (!error && raw && typeof raw === "object") {
        const provider = (raw as { provider?: { tutorApi?: unknown; openRouterModel?: unknown; nvidiaModel?: unknown } }).provider;
        if (provider?.tutorApi === "nvidia" || provider?.tutorApi === "openrouter") {
          writeTutorApi(provider.tutorApi);
          setTutorApi(provider.tutorApi);
        }
        if (typeof provider?.openRouterModel === "string" && provider.openRouterModel.trim()) {
          writeOpenRouterModel(provider.openRouterModel);
          setApiModel(provider.openRouterModel);
        }
        if (typeof provider?.nvidiaModel === "string" && provider.nvidiaModel.trim()) {
          writeNvidiaModel(provider.nvidiaModel);
          setNvModel(provider.nvidiaModel);
        }
      }
      setMessage(error ?? "Quaderno importato.");
    } catch {
      setMessage("Questo file non è un JSON del quaderno.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-3xl">Impostazioni</h1>
        <p className="text-sm text-muted">
          {cards.length} parole · {writings.length} testi · {stats.reviews} ripassi
        </p>
      </div>

      <Panel className="flex flex-col gap-3">
        <div>
          <h2 className="text-xl">Versione dell'app</h2>
          <p className="mt-1 text-sm text-muted">
            Versione {nativeUpdate ? nativeUpdate.versionName : APP_VERSION} installata
            {nativeUpdate ? ` (build ${nativeUpdate.versionCode})` : ""}.
          </p>
          {nativeUpdate ? (
            <p className="mt-2 text-sm text-muted">
              L'app controlla da sola le nuove versioni e ti avvisa: l'aggiornamento si installa
              sopra, senza perdere il quaderno.
            </p>
          ) : updateStatus === "nuova" ? (
            <p className="mt-2 text-sm">
              È disponibile la versione {updateLatest}. Installala sopra l'app che hai, senza
              disinstallarla, per non perdere il quaderno.{" "}
              <a className="font-semibold underline" href={APK_PAGE_URL} target="_blank" rel="noreferrer">
                Scarica il nuovo APK da GitHub Actions
              </a>
            </p>
          ) : updateStatus === "controllo" ? (
            <p className="mt-2 text-sm text-muted">Controllo se c'è una versione più nuova…</p>
          ) : updateStatus === "offline" ? (
            <p className="mt-2 text-sm text-muted">Senza rete non posso controllare gli aggiornamenti.</p>
          ) : (
            <p className="mt-2 text-sm text-muted">Hai l'ultima versione.</p>
          )}
        </div>
        {nativeUpdate ? (
          <>
            <QuietButton onClick={() => void nativeCheckForUpdate()}>
              Controlla aggiornamenti
            </QuietButton>
            <button
              type="button"
              role="switch"
              aria-checked={nativeUpdate.autoCheck}
              onClick={() => {
                const next = !nativeUpdate.autoCheck;
                setNativeUpdate({ ...nativeUpdate, autoCheck: next });
                void nativeSetAutoCheck(next).then((saved) => {
                  if (saved !== null) {
                    setNativeUpdate((current) =>
                      current ? { ...current, autoCheck: saved } : current,
                    );
                  }
                });
              }}
              className="flex h-12 items-center justify-between rounded-full border border-rule px-4"
            >
              <span className="font-semibold">Avvisami delle nuove versioni</span>
              <span className={nativeUpdate.autoCheck ? "text-pen" : "text-muted"}>
                {nativeUpdate.autoCheck ? "Sì" : "No"}
              </span>
            </button>
          </>
        ) : null}
      </Panel>

      <Panel>
        <h2 className="text-xl">Livello</h2>
        <div className="mt-3 flex gap-2">
          {LEVELS.map((level) => (
            <Chip
              key={level}
              active={settings.level === level}
              onClick={() => patchSettings({ level: level as Level })}
            >
              {level}
            </Chip>
          ))}
        </div>
      </Panel>

      <Panel className="flex flex-col gap-3">
        <h2 className="text-xl">Tutor</h2>
        <p className="text-sm text-muted">
          La correzione parte da questo telefono e va dritta all'API che scegli. Non c'è un server in mezzo.
          La chiave resta sul dispositivo e non entra nel file esportato. Il provider scelto qui vale per Tutor, parole, temi e frasi.
        </p>
        <div className="flex gap-2">
          <Chip
            active={tutorApi === "nvidia"}
            onClick={() => {
              writeTutorApi("nvidia");
              setTutorApi("nvidia");
            }}
          >
            NVIDIA
          </Chip>
          <Chip
            active={tutorApi === "openrouter"}
            onClick={() => {
              writeTutorApi("openrouter");
              setTutorApi("openrouter");
            }}
          >
            OpenRouter
          </Chip>
        </div>
      </Panel>

      <Panel className="flex flex-col gap-3">
        <h2 className="text-xl">API OpenRouter</h2>
        <p className="text-sm text-muted">
          Chiave e modello OpenRouter per il Tutor, le parole, i temi e le frasi quando il provider attivo è OpenRouter. La chiave resta su questo dispositivo.
        </p>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">{apiSaved ? "Sostituisci la chiave OpenRouter" : "Chiave OpenRouter"}</span>
          <input
            type="password"
            autoComplete="off"
            value={apiDraft}
            placeholder={apiSaved ? "Chiave già salvata" : "sk-or-…"}
            onChange={(event) => setApiDraft(event.target.value)}
            className="h-12 rounded-2xl border border-rule bg-paper px-3"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">Modello OpenRouter</span>
          <select
            value={apiModel}
            aria-label="Modello OpenRouter"
            onChange={(event) => setApiModel(event.target.value)}
            className="h-12 rounded-2xl border border-rule bg-paper px-3"
          >
            {apiOptions.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
          <span className="text-xs text-muted">
            {apiSelected ? `${apiSelected.note} · ${apiSelected.id}` : ""}
          </span>
        </label>
        <p className="text-xs text-muted">
          {orStatus === "live"
            ? `Lista live: ${apiOptions.length} modelli dal catalogo OpenRouter.`
            : orStatus === "carico"
              ? "Carico i modelli dal catalogo OpenRouter…"
              : "Senza rete: mostro i modelli consigliati."}
        </p>
        <div className="flex gap-2">
          <QuietButton disabled={orStatus === "carico"} onClick={() => void refreshOpenRouter()}>
            Aggiorna lista
          </QuietButton>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">Oppure scrivi un modello a mano</span>
          <div className="flex gap-2">
            <input
              type="text"
              autoComplete="off"
              value={orManual}
              aria-label="Modello OpenRouter scritto a mano"
              placeholder="es. openai/gpt-5.2-chat"
              onChange={(event) => setOrManual(event.target.value)}
              className="h-12 min-w-0 flex-1 rounded-2xl border border-rule bg-paper px-3"
            />
            <QuietButton
              onClick={() => {
                const value = orManual.trim();
                if (!value) return;
                setApiModel(value);
                setOrManual("");
                setApiNote("Modello scritto a mano impostato: premi «Salva OpenRouter» per salvarlo.");
              }}
            >
              Usa
            </QuietButton>
          </div>
        </div>
        <div className="flex gap-2">
          <QuietButton
            onClick={() => {
              if (!apiDraft.trim() && !apiSaved) {
                setApiNote("Incolla prima la chiave OpenRouter.");
                return;
              }
              if (apiDraft.trim()) {
                writeApiKey(apiDraft);
                setApiDraft("");
                setApiSaved(true);
              }
              writeOpenRouterModel(apiModel);
              setApiNote("Chiave e modello OpenRouter salvati su questo dispositivo.");
            }}
          >
            Salva OpenRouter
          </QuietButton>
          <QuietButton
            disabled={testingOr}
            onClick={async () => {
              setTestingOr(true);
              setApiNote("Provo la connessione OpenRouter…");
              try {
                await testProviderConnection("openrouter");
                setApiNote("Connessione OpenRouter riuscita. Chiave e modello rispondono.");
              } catch (error) {
                setApiNote(error instanceof Error ? error.message : "Connessione OpenRouter non riuscita.");
              } finally {
                setTestingOr(false);
              }
            }}
          >
            {testingOr ? "Provo…" : "Prova connessione"}
          </QuietButton>
          {apiSaved ? (
            <QuietButton
              onClick={() => {
                writeApiKey("");
                setApiDraft("");
                setApiSaved(false);
                setApiNote("Chiave rimossa da questo dispositivo.");
              }}
            >
              Rimuovi
            </QuietButton>
          ) : null}
        </div>
        {apiNote ? <p className="text-sm">{apiNote}</p> : null}
      </Panel>

      <Panel className="flex flex-col gap-3">
        <h2 className="text-xl">API NVIDIA</h2>
        <p className="text-sm text-muted">
          La chiave di build.nvidia.com serve al tutor, alle parole e alle frasi quando il provider attivo è NVIDIA. Resta su questo dispositivo.
          Il modello predefinito è nvidia/nemotron-3-ultra-550b-a55b.
        </p>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">{nvSaved ? "Sostituisci la chiave NVIDIA" : "Chiave NVIDIA"}</span>
          <input
            type="password"
            autoComplete="off"
            value={nvDraft}
            placeholder={nvSaved ? "Chiave già salvata" : "nvapi-…"}
            onChange={(event) => setNvDraft(event.target.value)}
            className="h-12 rounded-2xl border border-rule bg-paper px-3"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">Modello NVIDIA</span>
          <select
            value={nvModel}
            aria-label="Modello NVIDIA"
            onChange={(event) => setNvModel(event.target.value)}
            className="h-12 rounded-2xl border border-rule bg-paper px-3"
          >
            {nvOptions.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
          <span className="text-xs text-muted">
            {nvSelected ? `${nvSelected.note} · ${nvSelected.id}` : ""}
          </span>
        </label>
        <p className="text-xs text-muted">
          {nvStatus === "live"
            ? `Lista live: ${nvOptions.length} modelli dal catalogo NVIDIA.`
            : nvStatus === "carico"
              ? "Carico i modelli dal catalogo NVIDIA…"
              : "Senza rete: mostro i modelli consigliati."}
        </p>
        <div className="flex gap-2">
          <QuietButton disabled={nvStatus === "carico"} onClick={() => void refreshNvidia()}>
            Aggiorna lista
          </QuietButton>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">Oppure scrivi un modello a mano</span>
          <div className="flex gap-2">
            <input
              type="text"
              autoComplete="off"
              value={nvManual}
              aria-label="Modello NVIDIA scritto a mano"
              placeholder="es. nvidia/nemotron-3-ultra-550b-a55b"
              onChange={(event) => setNvManual(event.target.value)}
              className="h-12 min-w-0 flex-1 rounded-2xl border border-rule bg-paper px-3"
            />
            <QuietButton
              onClick={() => {
                const value = nvManual.trim();
                if (!value) return;
                setNvModel(value);
                setNvManual("");
                setNvNote("Modello scritto a mano impostato: premi «Salva NVIDIA» per salvarlo.");
              }}
            >
              Usa
            </QuietButton>
          </div>
        </div>
        <div className="flex gap-2">
          <QuietButton
            onClick={() => {
              if (!nvDraft.trim() && !nvSaved) {
                setNvNote("Incolla prima la chiave NVIDIA.");
                return;
              }
              if (nvDraft.trim()) writeNvidiaKey(nvDraft);
              writeNvidiaModel(nvModel);
              setNvDraft("");
              setNvSaved(Boolean(readNvidiaKey()));
              setNvModel(readNvidiaModel());
              setNvNote("Impostazioni NVIDIA salvate su questo dispositivo.");
            }}
          >
            Salva NVIDIA
          </QuietButton>
          <QuietButton
            disabled={testingNv}
            onClick={async () => {
              setTestingNv(true);
              setNvNote("Provo la connessione NVIDIA…");
              try {
                await testProviderConnection("nvidia");
                setNvNote("Connessione NVIDIA riuscita. Chiave e modello rispondono.");
              } catch (error) {
                setNvNote(error instanceof Error ? error.message : "Connessione NVIDIA non riuscita.");
              } finally {
                setTestingNv(false);
              }
            }}
          >
            {testingNv ? "Provo…" : "Prova connessione"}
          </QuietButton>
          {nvSaved ? (
            <QuietButton
              onClick={() => {
                writeNvidiaKey("");
                setNvDraft("");
                setNvSaved(false);
                setNvNote("Chiave NVIDIA rimossa.");
              }}
            >
              Rimuovi
            </QuietButton>
          ) : null}
        </div>
        {nvNote ? <p className="text-sm">{nvNote}</p> : null}
      </Panel>

      <Panel className="flex flex-col gap-3">
        <h2 className="text-xl">Tutor e voce</h2>
        <button
          type="button"
          role="switch"
          aria-checked={settings.aiEnabled}
          onClick={() => patchSettings({ aiEnabled: !settings.aiEnabled })}
          className="flex h-12 items-center justify-between rounded-full border border-rule px-4"
        >
          <span className="font-semibold">{settings.aiEnabled ? "Tutor acceso" : "Tutor spento"}</span>
          <span className={settings.aiEnabled ? "text-pen" : "text-muted"}>
            {settings.aiEnabled ? "Sì" : "No"}
          </span>
        </button>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">Velocità della voce · {settings.speechRate.toFixed(2)}</span>
          <input
            type="range"
            min={0.75}
            max={1.15}
            step={0.01}
            value={settings.speechRate}
            aria-label="Velocità della voce"
            onChange={(event) => patchSettings({ speechRate: Number(event.target.value) })}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">Obiettivo giornaliero · {settings.dailyGoalMinutes} minuti</span>
          <input
            type="range"
            min={5}
            max={60}
            step={5}
            value={settings.dailyGoalMinutes}
            aria-label="Obiettivo giornaliero in minuti"
            onChange={(event) => patchSettings({ dailyGoalMinutes: Number(event.target.value) })}
          />
        </label>
        <button
          type="button"
          role="switch"
          aria-checked={settings.autoSpeak}
          onClick={() => patchSettings({ autoSpeak: !settings.autoSpeak })}
          className="flex h-12 items-center justify-between rounded-full border border-rule px-4"
        >
          <span className="font-semibold">Lettura automatica</span>
          <span>{settings.autoSpeak ? "Sì" : "No"}</span>
        </button>
        <button
          type="button"
          onClick={() => patchSettings({ theme: settings.theme === "night" ? "paper" : "night" })}
          className="flex h-12 items-center justify-between rounded-full border border-rule px-4"
        >
          <span className="font-semibold">Aspetto</span>
          <span>{settings.theme === "night" ? "Notte" : "Carta"}</span>
        </button>
      </Panel>

      <Panel className="flex flex-col gap-2">
        <h2 className="text-xl">Copia di sicurezza</h2>
        <p className="text-sm text-muted">
          Il quaderno vive in questo browser. Se cambi telefono, esporta prima il file e importalo di là.
        </p>
        <QuietButton onClick={exportJson}>Esporta JSON</QuietButton>
        <QuietButton onClick={exportAnki}>Esporta per Anki</QuietButton>
        <QuietButton onClick={() => fileRef.current?.click()}>Importa JSON</QuietButton>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(event) => void onFile(event.target.files?.[0])}
        />
        {message ? <p className="text-sm">{message}</p> : null}
      </Panel>

      <Panel>
        <h2 className="text-xl">Svuota il quaderno</h2>
        <p className="mt-1 text-sm text-muted">Torna alle parole di partenza e cancella testi e statistiche.</p>
        {confirmReset ? (
          <div className="mt-3 flex gap-2">
            <QuietButton
              onClick={() => {
                reset();
                setConfirmReset(false);
                setMessage("Quaderno azzerato.");
              }}
            >
              Conferma
            </QuietButton>
            <QuietButton onClick={() => setConfirmReset(false)}>Annulla</QuietButton>
          </div>
        ) : (
          <QuietButton className="mt-3" onClick={() => setConfirmReset(true)}>
            Azzera
          </QuietButton>
        )}
      </Panel>
    </div>
  );
}
