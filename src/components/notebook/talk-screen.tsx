import { useState } from "react";
import { DIALOGUES, type DialogueChoice } from "@/lib/notebook/content";
import { audioFailure, speakEnglish } from "@/lib/notebook/speech";
import { useNotebook } from "@/lib/notebook/store";
import { ask } from "@/lib/notebook/ask";
import type { TutorError } from "@/lib/notebook/types";
import { Panel, PrimaryButton, QuietButton } from "./ui";
import { ProviderBadge } from "./provider-badge";

type Line = {
  id: string;
  role: "user" | "assistant";
  en: string;
  it?: string;
  errors?: TutorError[];
};

export function TalkScreen() {
  const settings = useNotebook((s) => s.settings);
  const record = useNotebook((s) => s.record);
  const logTutorErrors = useNotebook((s) => s.logTutorErrors);
  const [packId, setPackId] = useState(DIALOGUES[0].id);
  const [beat, setBeat] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const pack = DIALOGUES.find((item) => item.id === packId) ?? DIALOGUES[0];
  const step = pack.beats[beat];

  function reset(nextId: string) {
    setPackId(nextId);
    setBeat(0);
    setLines([]);
    setDraft("");
    setNote("");
  }

  function pushLine(line: Omit<Line, "id">) {
    setLines((current) => [...current, { ...line, id: `${Date.now()}-${current.length}` }]);
    if (settings.autoSpeak && line.role === "assistant") {
      void speakEnglish(line.en, settings.speechRate).then((ok) => {
        if (!ok) setNote(audioFailure());
      });
    }
  }

  function choose(choice: DialogueChoice) {
    if (!step || beat >= pack.beats.length) return;
    record("talk");
    const follow = pack.beats[beat + 1];
    const closing = {
      en: "Nice. That is the end of this short scene.",
      it: "Bene. Questa scena è finita.",
    };
    setLines((current) => {
      const next = [...current];
      if (next.length === 0) {
        next.push({ id: `open-${beat}`, role: "assistant", en: step.tutor, it: step.tutorIt });
      }
      next.push({ id: `user-${Date.now()}`, role: "user", en: choice.en, it: choice.label });
      next.push(
        follow
          ? { id: `tutor-${beat + 1}`, role: "assistant", en: follow.tutor, it: follow.tutorIt }
          : { id: `end-${Date.now()}`, role: "assistant", en: closing.en, it: closing.it },
      );
      return next;
    });
    if (settings.autoSpeak) {
      void speakEnglish(follow ? follow.tutor : closing.en, settings.speechRate).then((ok) => {
        if (!ok) setNote(audioFailure());
      });
    }
    setBeat(follow ? beat + 1 : pack.beats.length);
  }

  async function sendFree() {
    const text = draft.trim();
    if (!text) return;
    if (!settings.aiEnabled) {
      setNote("Il tutor è spento. Puoi seguire le risposte già pronte, senza inviare testo.");
      return;
    }
    setBusy(true);
    setNote("");
    setDraft("");
    const history = [
      ...(lines.length === 0 && step ? [{ role: "assistant" as const, text: step.tutor }] : []),
      ...lines.map((line) => ({ role: line.role, text: line.en })),
    ];
    setLines((current) => {
      const next = [...current];
      if (next.length === 0 && step) {
        next.push({ id: "open-free", role: "assistant", en: step.tutor, it: step.tutorIt });
      }
      next.push({ id: `user-${Date.now()}`, role: "user", en: text });
      return next;
    });
    record("talk");
    try {
      const result = await ask({
        task: "chat",
        level: settings.level,
        text,
        context: `Scene: ${pack.title}. Stay in this situation. One short reply.`,
        example: "",
        history,
      });
      if (!result.ok) {
        setNote(result.error);
        return;
      }
      pushLine({
        role: "assistant",
        en: result.reply || result.corrected || "Could you say that another way?",
        it: result.translation,
        errors: result.errors,
      });
      logTutorErrors("talk", text, result.errors);
    } catch {
      setNote("Tutor non raggiungibile. La scena guidata funziona anche senza rete.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-3xl">Dialoghi</h1>
        <ProviderBadge />
        <p className="text-sm text-muted">
          Scena guidata sempre disponibile. La chat libera parte solo se il tutor è acceso.
        </p>
      </div>
      <div className="flex gap-2">
        {DIALOGUES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => reset(item.id)}
            className={
              item.id === pack.id
                ? "h-10 rounded-full bg-ink px-3 text-sm font-semibold text-card"
                : "h-10 rounded-full border border-rule bg-card px-3 text-sm font-semibold"
            }
          >
            {item.title}
          </button>
        ))}
      </div>
      <div className="flex min-h-48 flex-col gap-3" aria-live="polite">
        {lines.length === 0 && step ? (
          <Panel>
            <p>{step.tutor}</p>
            <p className="mt-1 text-sm text-muted">{step.tutorIt}</p>
          </Panel>
        ) : null}
        {lines.map((line) => (
          <div
            key={line.id}
            className={
              line.role === "user"
                ? "ml-8 rounded-2xl bg-ink px-4 py-3 text-card"
                : "mr-8 rounded-2xl border border-rule bg-card px-4 py-3"
            }
          >
            <p>{line.en}</p>
            {line.it ? <p className="mt-1 text-sm opacity-80">{line.it}</p> : null}
            {line.errors?.map((error) => (
              <p key={`${error.original}-${error.rule}`} className="mt-2 text-sm text-pen">
                {error.original} → {error.correction}. {error.rule}
              </p>
            ))}
          </div>
        ))}
      </div>
      {step && beat < pack.beats.length ? (
        <div className="flex flex-col gap-2">
          {step.choices.map((choice) => (
            <QuietButton key={choice.en} onClick={() => choose(choice)}>
              {choice.label}
            </QuietButton>
          ))}
        </div>
      ) : (
        <QuietButton onClick={() => reset(pack.id)}>Ricomincia la scena</QuietButton>
      )}
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Oppure scrivi tu</span>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={3}
          maxLength={600}
          className="rounded-2xl border border-rule bg-card px-3 py-3"
          placeholder="Una frase in inglese"
        />
      </label>
      <PrimaryButton onClick={() => void sendFree()} disabled={busy || !settings.aiEnabled}>
        {settings.aiEnabled ? (busy ? "Scrive…" : "Chiedi a Tutor") : "Tutor spento"}
      </PrimaryButton>
      {note ? <p className="text-sm text-pen">{note}</p> : null}
    </div>
  );
}
