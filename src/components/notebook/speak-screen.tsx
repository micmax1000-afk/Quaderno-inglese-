import { useEffect, useMemo, useState } from "react";
import { Mic, Volume2 } from "lucide-react";
import { listenFor, type ListenItem } from "@/lib/notebook/content";
import { activeAiLabel, generateSentences } from "@/lib/notebook/nvidia";
import { similarity } from "@/lib/notebook/score";
import { audioFailure, speakEnglish, startDictation } from "@/lib/notebook/speech";
import { useNotebook } from "@/lib/notebook/store";
import { ask } from "@/lib/notebook/ask";
import type { TutorResult } from "@/lib/notebook/types";
import { Chip, Panel, PrimaryButton, QuietButton } from "./ui";
import { ProviderBadge } from "./provider-badge";

export function SpeakScreen() {
  const settings = useNotebook((s) => s.settings);
  const record = useNotebook((s) => s.record);
  const patchSettings = useNotebook((s) => s.patchSettings);
  const logTutorErrors = useNotebook((s) => s.logTutorErrors);
  const itemsBase = useMemo(() => listenFor(settings.level), [settings.level]);
  const [extra, setExtra] = useState<ListenItem[]>([]);
  const items = useMemo(() => [...extra, ...itemsBase], [extra, itemsBase]);
  const [index, setIndex] = useState(0);
  const [heard, setHeard] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [micNote, setMicNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [tutor, setTutor] = useState<TutorResult | null>(null);
  const [tutorError, setTutorError] = useState("");
  const [making, setMaking] = useState(false);
  const item = items[index % Math.max(items.length, 1)];

  useEffect(() => {
    if (!item || !settings.autoSpeak) return;
    const id = window.setTimeout(() => {
      void speakEnglish(item.en, settings.speechRate).then((ok) => {
        if (!ok) setMicNote(audioFailure());
      });
    }, 250);
    return () => window.clearTimeout(id);
  }, [item, settings.autoSpeak, settings.speechRate]);

  async function makeSentences() {
    setMaking(true);
    setTutorError("");
    try {
      const created = await generateSentences(settings.level);
      if (!created.length) {
        setTutorError(`${activeAiLabel()} non ha mandato frasi utilizzabili.`);
        return;
      }
      setExtra((current) => [...created, ...current]);
      setIndex(0);
      setHeard("");
      setScore(null);
      setTutor(null);
      setMicNote("");
    } catch (error) {
      setTutorError(error instanceof Error ? error.message : `${activeAiLabel()} non risponde.`);
    } finally {
      setMaking(false);
    }
  }

  function next() {
    setIndex((value) => value + 1);
    setHeard("");
    setScore(null);
    setTutor(null);
    setTutorError("");
    setMicNote("");
  }

  function check() {
    if (!item) return;
    setScore(similarity(heard, item.en));
    record("speak");
  }

  function listen() {
    if (!item) return;
    setMicNote("");
    const rec = startDictation(
      (text) => setHeard(text),
      () => setListening(false),
      (message) => setMicNote(message),
    );
    if (!rec) {
      setMicNote("Il microfono non è disponibile qui. Puoi scrivere quello che hai sentito.");
      return;
    }
    setListening(true);
  }

  async function evaluate() {
    if (!item || !heard.trim()) {
      setTutorError("Prima ascolta e prova a ripetere.");
      return;
    }
    if (!settings.aiEnabled) {
      setTutorError("Il tutor è spento. Il confronto qui sopra resta sul dispositivo.");
      return;
    }
    setBusy(true);
    setTutorError("");
    try {
      const result = await ask({
        task: "repeat",
        level: settings.level,
        text: heard.trim(),
        context: `Target sentence: ${item.en}. Italian cue: ${item.it}`,
        example: item.en,
        history: [],
      });
      if (result.ok) {
        setTutor(result);
        logTutorErrors("speak", heard.trim(), result.errors);
      } else setTutorError(result.error);
    } catch {
      setTutorError("Tutor non raggiungibile.");
    } finally {
      setBusy(false);
    }
  }

  if (!item) return null;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-3xl">Ascolta</h1>
        <ProviderBadge />
        <p className="text-sm text-muted">Senti la frase, poi ripetila. Livello {settings.level}.</p>
      </div>
      <Panel>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">In italiano</p>
        <h2 className="mt-2 text-2xl">{item.it}</h2>
        <QuietButton
          className="mt-4"
          onClick={() => {
            setMicNote("");
            void speakEnglish(item.en, settings.speechRate).then((ok) => {
              if (!ok) setMicNote(audioFailure());
            });
          }}
        >
          <Volume2 className="size-4" aria-hidden="true" />
          Ascolta in inglese
        </QuietButton>
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Velocità di lettura">
          <Chip active={settings.speechRate <= 0.85} onClick={() => patchSettings({ speechRate: 0.8 })}>
            Lenta
          </Chip>
          <Chip active={settings.speechRate > 0.85 && settings.speechRate <= 1} onClick={() => patchSettings({ speechRate: 0.95 })}>
            Normale
          </Chip>
          <Chip active={settings.speechRate > 1} onClick={() => patchSettings({ speechRate: 1.1 })}>
            Veloce
          </Chip>
        </div>
        <p className="mt-3 text-sm text-muted">La frase scritta compare dopo il confronto.</p>
      </Panel>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Quello che hai detto</span>
        <textarea
          value={heard}
          onChange={(event) => setHeard(event.target.value)}
          rows={3}
          className="rounded-2xl border border-rule bg-card px-3 py-3"
          placeholder="Scrivi o detta in inglese"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <QuietButton onClick={listen} disabled={listening}>
          <Mic className="size-4" aria-hidden="true" />
          {listening ? "Ti ascolto…" : "Microfono"}
        </QuietButton>
        <QuietButton onClick={check}>Confronta</QuietButton>
      </div>
      {micNote ? <p className="text-sm text-muted">{micNote}</p> : null}
      {score != null ? (
        <Panel>
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Vicino al modello</p>
          <p className="font-display text-3xl tabular-nums">{score}</p>
          <p className="mt-2">{item.en}</p>
          <p className="mt-1 text-sm text-muted">Non è un voto di pronuncia: conta le parole che combaciano.</p>
        </Panel>
      ) : null}
      <PrimaryButton onClick={() => void evaluate()} disabled={busy}>
        {busy ? "Valuto…" : "Chiedi a Tutor"}
      </PrimaryButton>
      {tutorError ? <p className="text-sm text-pen">{tutorError}</p> : null}
      {tutor ? (
        <Panel>
          {tutor.praise ? <p>{tutor.praise}</p> : null}
          {tutor.corrected ? <p className="mt-2">{tutor.corrected}</p> : null}
          {tutor.errors.map((error) => (
            <p key={`${error.original}-${error.rule}`} className="mt-2 text-sm text-muted">
              {error.original} → {error.correction}. {error.rule}
            </p>
          ))}
        </Panel>
      ) : null}
      <QuietButton onClick={() => void makeSentences()} disabled={making}>
        {making ? `${activeAiLabel()} sta scrivendo…` : `Crea frasi con ${activeAiLabel()}`}
      </QuietButton>
      <QuietButton onClick={next}>Frase successiva</QuietButton>
    </div>
  );
}
