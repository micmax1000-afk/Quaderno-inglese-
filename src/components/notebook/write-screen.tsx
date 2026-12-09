import { useEffect, useMemo, useRef, useState } from "react";
import { promptsFor, type WritePrompt } from "@/lib/notebook/content";
import { activeAiLabel, generatePrompt } from "@/lib/notebook/nvidia";
import { offlineWrite } from "@/lib/notebook/score";
import { useNotebook } from "@/lib/notebook/store";
import { readDraft } from "@/lib/notebook/daily";
import { ask } from "@/lib/notebook/ask";
import type { Level, TutorResult } from "@/lib/notebook/types";
import { LEVELS } from "@/lib/notebook/types";
import { Chip, Panel, PrimaryButton, QuietButton } from "./ui";
import { ProviderBadge } from "./provider-badge";

export function WriteScreen() {
  const settings = useNotebook((s) => s.settings);
  const patchSettings = useNotebook((s) => s.patchSettings);
  const record = useNotebook((s) => s.record);
  const drafts = useNotebook((s) => s.drafts);
  const setDraft = useNotebook((s) => s.setDraft);
  const addCard = useNotebook((s) => s.addCard);
  const logTutorErrors = useNotebook((s) => s.logTutorErrors);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState<ReturnType<typeof offlineWrite> | null>(null);
  const [tutor, setTutor] = useState<TutorResult | null>(null);
  const [tutorError, setTutorError] = useState("");
  const [saved, setSaved] = useState(false);
  const [custom, setCustom] = useState<WritePrompt | null>(null);
  const [making, setMaking] = useState(false);

  const prompts = useMemo(() => promptsFor(settings.level), [settings.level]);
  const prompt = custom ?? prompts[index] ?? prompts[0];
  const promptId = prompt?.id ?? "";
  const loadedFor = useRef("");

  // Ripristina la bozza salvata per questo tema (una volta per tema).
  useEffect(() => {
    if (!promptId || loadedFor.current === promptId) return;
    loadedFor.current = promptId;
    const saved = readDraft(drafts, promptId);
    setText(saved);
  }, [promptId, drafts]);


  function changeLevel(level: Level) {
    patchSettings({ level });
    setIndex(0);
    setCustom(null);
    clearResult();
  }

  function clearResult() {
    setOffline(null);
    setTutor(null);
    setTutorError("");
    setSaved(false);
  }

  async function makePrompt() {
    setMaking(true);
    setTutorError("");
    try {
      const next = await generatePrompt(settings.level);
      setCustom(next);
      setText("");
      loadedFor.current = next.id;
      clearResult();
    } catch (error) {
      setTutorError(error instanceof Error ? error.message : `${activeAiLabel()} non risponde.`);
    } finally {
      setMaking(false);
    }
  }

  async function correct() {
    if (!prompt) return;
    const body = text.trim();
    if (!body) {
      setTutorError("Scrivi almeno una frase in inglese.");
      return;
    }
    const local = offlineWrite(prompt, body);
    setOffline(local);
    setTutor(null);
    setTutorError("");
    setSaved(false);
    record("write", { promptId: prompt.id, text: body, offlineScore: local.score });
    if (!settings.aiEnabled) return;
    setBusy(true);
    try {
      const result = await ask({
        task: "write",
        level: settings.level,
        text: body,
        context: `${prompt.title}. ${prompt.promptIt}`,
        example: prompt.example,
        history: [],
      });
      if (result.ok) {
        setTutor(result);
        logTutorErrors("write", body, result.errors);
      } else setTutorError(result.error);
    } catch {
      setTutorError("Non riesco a raggiungere il tutor. Il voto offline resta valido.");
    } finally {
      setBusy(false);
    }
  }

  function saveCorrection() {
    if (!tutor?.corrected || !prompt) return;
    const ok = addCard({
      en: tutor.corrected,
      it: tutor.translation || prompt.title,
      example: text.trim(),
      level: settings.level,
    });
    setSaved(ok);
  }

  if (!prompt) return null;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-3xl">Scrivi</h1>
        <ProviderBadge />
        <p className="text-sm text-muted">Prima il voto sul dispositivo, poi il tutor se lo vuoi.</p>
      </div>
      <div className="flex gap-2">
        {LEVELS.map((level) => (
          <Chip key={level} active={settings.level === level} onClick={() => changeLevel(level)}>
            {level}
          </Chip>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {prompts.map((item, itemIndex) => (
          <Chip
            key={item.id}
            active={!custom && itemIndex === index}
            onClick={() => {
              setIndex(itemIndex);
              setCustom(null);
              clearResult();
            }}
          >
            {item.title}
          </Chip>
        ))}
      </div>
      <QuietButton onClick={() => void makePrompt()} disabled={making}>
        {making ? `${activeAiLabel()} sta scrivendo…` : custom ? `Altro tema da ${activeAiLabel()}` : `Crea un tema con ${activeAiLabel()}`}
      </QuietButton>
      <Panel>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">{prompt.level}</p>
        <h2 className="mt-1 text-2xl">{prompt.title}</h2>
        <p className="mt-2">{prompt.promptIt}</p>
        <ul className="mt-3 flex flex-col gap-1 text-sm text-muted">
          {prompt.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </Panel>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Il tuo testo</span>
        <textarea
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            if (promptId) setDraft(promptId, event.target.value);
          }}
          rows={6}
          maxLength={1200}
          placeholder="Scrivi in inglese…"
          className="rounded-2xl border border-rule bg-card px-3 py-3 leading-relaxed"
        />
      </label>
      <PrimaryButton onClick={() => void correct()} disabled={busy}>
        {busy ? "Il tutor sta leggendo…" : "Chiedi a Tutor"}
      </PrimaryButton>
      {tutorError ? (
        <p className="text-sm text-pen" role="status">
          {tutorError}
        </p>
      ) : null}
      {offline ? (
        <Panel>
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Sul dispositivo</p>
          <p className="mt-1 font-display text-3xl tabular-nums">{offline.score}</p>
          <p className="mt-1">{offline.message}</p>
          {offline.miss.length ? (
            <p className="mt-2 text-sm text-muted">Prova a usare: {offline.miss.join(", ")}</p>
          ) : null}
          <p className="mt-3 text-sm text-muted">Esempio: {prompt.example}</p>
        </Panel>
      ) : null}
      {tutor ? (
        <Panel>
          <p className="text-xs font-semibold tracking-wide text-pen uppercase">
            Tutor{tutor.score != null ? ` · ${tutor.score}` : ""}
            {tutor.cached ? " · già visto" : ""}
          </p>
          {tutor.praise ? <p className="mt-2">{tutor.praise}</p> : null}
          {tutor.corrected ? (
            <div className="mt-3">
              <p className="text-xs font-semibold text-muted uppercase">Versione corretta</p>
              <p className="mt-1">{tutor.corrected}</p>
            </div>
          ) : null}
          {tutor.translation ? <p className="mt-2 text-muted">{tutor.translation}</p> : null}
          {tutor.errors.length ? (
            <ul className="mt-3 flex flex-col gap-2">
              {tutor.errors.map((error) => (
                <li key={`${error.original}-${error.correction}`} className="text-sm">
                  <p>
                    <span className="line-through">{error.original}</span> → {error.correction}
                  </p>
                  {error.rule ? <p className="text-muted">{error.rule}</p> : null}
                </li>
              ))}
            </ul>
          ) : null}
          {tutor.tips.length ? (
            <ul className="mt-3 text-sm text-muted">
              {tutor.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          ) : null}
          {tutor.corrected ? (
            <QuietButton className="mt-4" onClick={saveCorrection} disabled={saved}>
              {saved ? "Nel ripasso" : "Salva la frase nel ripasso"}
            </QuietButton>
          ) : null}
        </Panel>
      ) : null}
    </div>
  );
}
