import { useMemo, useState } from "react";
import { Check, RotateCcw, Trash2 } from "lucide-react";
import { useNotebook } from "@/lib/notebook/store";
import { Panel, Chip, QuietButton } from "./ui";

const SOURCE_LABEL: Record<string, string> = {
  write: "Scrivi",
  speak: "Ascolta",
  talk: "Dialoghi",
};

function dayLabel(at: number) {
  if (!at) return "";
  return new Date(at).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ErrorsScreen() {
  const errors = useNotebook((s) => s.errors);
  const markErrorDone = useNotebook((s) => s.markErrorDone);
  const clearErrors = useNotebook((s) => s.clearErrors);
  const [showDone, setShowDone] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const open = useMemo(() => errors.filter((e) => !e.done), [errors]);
  const done = useMemo(() => errors.filter((e) => e.done), [errors]);
  const visible = showDone ? errors : open;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-3xl">Diario errori</h1>
        <p className="text-sm text-muted">
          {open.length === 0
            ? "Nessun errore da ripassare. Le correzioni del Tutor finiranno qui."
            : `${open.length} ${open.length === 1 ? "errore" : "errori"} da ripassare.`}
        </p>
      </div>

      <div className="flex gap-2">
        <Chip active={!showDone} onClick={() => setShowDone(false)}>
          Da ripassare ({open.length})
        </Chip>
        <Chip active={showDone} onClick={() => setShowDone(true)}>
          Ripassati ({done.length})
        </Chip>
      </div>

      {visible.length === 0 ? (
        <Panel>
          <p className="text-sm text-muted">
            {showDone
              ? "Non hai ancora segnato nessun errore come ripassato."
              : "Quando chiedi una correzione a Tutor (Scrivi, Ascolta, Dialoghi), gli errori salvati compaiono qui."}
          </p>
        </Panel>
      ) : (
        visible.map((error) => (
          <Panel key={error.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                {SOURCE_LABEL[error.source] ?? error.source}
                {error.at ? ` · ${dayLabel(error.at)}` : ""}
              </p>
              {error.done ? (
                <span className="rounded-full border border-rule px-2 py-0.5 text-xs text-muted">
                  Ripassato
                </span>
              ) : null}
            </div>
            <p className="text-base">
              <span className="text-muted line-through">{error.original}</span>
            </p>
            <p className="text-base font-semibold">{error.correction}</p>
            {error.rule ? <p className="text-sm text-muted">{error.rule}</p> : null}
            {error.context ? (
              <p className="text-xs text-muted">Frase originale: “{error.context}”</p>
            ) : null}
            <div className="flex gap-2 pt-1">
              {error.done ? (
                <QuietButton onClick={() => markErrorDone(error.id, false)}>
                  <RotateCcw className="size-4" aria-hidden="true" /> Da ripassare di nuovo
                </QuietButton>
              ) : (
                <QuietButton onClick={() => markErrorDone(error.id, true)}>
                  <Check className="size-4" aria-hidden="true" /> Segna ripassato
                </QuietButton>
              )}
            </div>
          </Panel>
        ))
      )}

      {errors.length > 0 ? (
        <div className="flex flex-col gap-2">
          {confirmClear ? (
            <Panel className="flex flex-col gap-3">
              <p className="text-sm">
                Cancellare tutto il Diario errori? Le parole salvate in Parole restano.
              </p>
              <div className="flex gap-2">
                <QuietButton
                  onClick={() => {
                    clearErrors();
                    setConfirmClear(false);
                  }}
                >
                  <Trash2 className="size-4" aria-hidden="true" /> Sì, cancella tutto
                </QuietButton>
                <QuietButton onClick={() => setConfirmClear(false)}>Annulla</QuietButton>
              </div>
            </Panel>
          ) : (
            <QuietButton onClick={() => setConfirmClear(true)}>
              <Trash2 className="size-4" aria-hidden="true" /> Cancella Diario errori
            </QuietButton>
          )}
        </div>
      ) : null}
    </div>
  );
}
