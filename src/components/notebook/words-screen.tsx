import { useMemo, useState } from "react";
import { Plus, Volume2 } from "lucide-react";
import { LEVELS, type Grade, type Level } from "@/lib/notebook/types";
import { audioFailure, speakEnglish } from "@/lib/notebook/speech";
import { isNewLimitReached, newAllowance, todaysCards } from "@/lib/notebook/daily";
import { useNotebook } from "@/lib/notebook/store";
import { activeAiLabel, generateWords } from "@/lib/notebook/nvidia";
import { Chip, Panel, PrimaryButton, QuietButton } from "./ui";
import { ProviderBadge } from "./provider-badge";

type BrowseStatus = "all" | "new" | "due" | "learned";

const BROWSE_STATUSES: { id: BrowseStatus; label: string }[] = [
  { id: "all", label: "Tutte" },
  { id: "new", label: "Nuove" },
  { id: "due", label: "In scadenza" },
  { id: "learned", label: "Imparate" },
];

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesQuery(item: { en: string; it: string }, query: string) {
  if (!query) return true;
  const haystack = `${normalizeSearch(item.en)} ${normalizeSearch(item.it)}`;
  return query.split(" ").every((token) => haystack.includes(token));
}

const GRADES: { id: Grade; label: string }[] = [
  { id: "again", label: "Ancora" },
  { id: "hard", label: "Difficile" },
  { id: "good", label: "Bene" },
  { id: "easy", label: "Facile" },
];

export function WordsScreen() {
  const cards = useNotebook((s) => s.cards);
  const settings = useNotebook((s) => s.settings);
  const sessionReviews = useNotebook((s) => s.sessionReviews);
  const review = useNotebook((s) => s.review);
  const addCard = useNotebook((s) => s.addCard);
  const [show, setShow] = useState(false);
  const [keepGoing, setKeepGoing] = useState(false);
  const [browse, setBrowse] = useState(false);
  const [filter, setFilter] = useState<Level | "all">("all");
  const [status, setStatus] = useState<BrowseStatus>("all");
  const [query, setQuery] = useState("");
  const [en, setEn] = useState("");
  const [it, setIt] = useState("");
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const due = useMemo(() => todaysCards(cards, settings.level), [cards, settings.level]);
  const card = due[0];
  const allowance = newAllowance(cards, settings.level);
  const newLimit = isNewLimitReached(cards, settings.level);
  const capped = sessionReviews >= 8 && due.length > 0 && !keepGoing;

  function grade(value: Grade) {
    if (!card) return;
    review(card.id, value);
    setShow(false);
  }

  function saveWord() {
    const ok = addCard({ en, it, level: settings.level });
    setNote(ok ? "Aggiunta al ripasso di oggi." : "Questa parola è già nel mazzo. Inserisci inglese e italiano.");
    if (ok) {
      setEn("");
      setIt("");
    }
  }

  async function createWords() {
    setBusy(true);
    setNote("");
    try {
      const words = await generateWords(settings.level, topic);
      let added = 0;
      for (const word of words) {
        if (addCard({ ...word, level: settings.level })) added += 1;
      }
      setNote(added ? `${added} parole nuove nel ripasso di oggi.` : "Nessuna parola nuova.");
    } catch (error) {
      setNote(error instanceof Error ? error.message : `${activeAiLabel()} non risponde.`);
    } finally {
      setBusy(false);
    }
  }

  const now = Date.now();
  const normalizedQuery = normalizeSearch(query);
  const list = cards.filter((item) => {
    if (filter !== "all" && item.level !== filter) return false;
    if (status === "new" && item.reps !== 0) return false;
    if (status === "due" && item.due > now) return false;
    if (status === "learned" && !(item.reps >= 2 && item.due > now)) return false;
    if (!matchesQuery(item, normalizedQuery)) return false;
    return true;
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Parole</h1>
          <ProviderBadge />
          <p className="text-sm text-muted">
            {due.length} in scadenza · {allowance} nuove oggi
          </p>
        </div>
        <QuietButton className="w-auto" onClick={() => setBrowse((v) => !v)}>
          {browse ? "Ripassa" : "Mazzo"}
        </QuietButton>
      </div>

      {browse ? (
        <>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cerca una parola…"
            aria-label="Cerca nel mazzo"
            className="h-11 rounded-xl border border-rule bg-paper px-3"
          />
          <div className="flex gap-2 overflow-x-auto pb-1">
            <Chip active={filter === "all"} onClick={() => setFilter("all")}>
              Tutti i livelli
            </Chip>
            {LEVELS.map((level) => (
              <Chip key={level} active={filter === level} onClick={() => setFilter(level)}>
                {level}
              </Chip>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {BROWSE_STATUSES.map((item) => (
              <Chip key={item.id} active={status === item.id} onClick={() => setStatus(item.id)}>
                {item.label}
              </Chip>
            ))}
          </div>
          <p className="text-sm text-muted">
            {list.length} {list.length === 1 ? "parola" : "parole"}
          </p>
          {list.length === 0 ? (
            <Panel>
              <h2 className="text-xl">Nessuna parola trovata</h2>
              <p className="mt-2 text-muted">Prova a cambiare ricerca o filtri.</p>
              <QuietButton
                className="mt-4 w-auto"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                  setStatus("all");
                }}
              >
                Azzera filtri
              </QuietButton>
            </Panel>
          ) : null}
          <ul className="flex flex-col gap-2">
            {list.map((item) => (
              <li key={item.id} className="rounded-2xl border border-rule bg-card px-4 py-3">
                <p className="font-semibold">{item.en}</p>
                <p className="text-sm text-muted">{item.it}</p>
              </li>
            ))}
          </ul>
        </>
      ) : capped ? (
        <Panel>
          <h2 className="text-2xl">Otto parole bastano</h2>
          <p className="mt-2 text-muted">
            Il ripasso breve si ricorda meglio di una pila lunga. Puoi fermarti o continuare.
          </p>
          <PrimaryButton className="mt-4" onClick={() => setKeepGoing(true)}>
            Continuo
          </PrimaryButton>
        </Panel>
      ) : card ? (
        <Panel className="min-h-64">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">{card.level}</p>
          <div className="mt-3 flex items-start justify-between gap-3">
            <h2 className="font-display text-4xl">{card.en}</h2>
            <button
              type="button"
              aria-label="Ascolta la parola"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-rule"
              onClick={() => {
                void speakEnglish(card.en, settings.speechRate).then((ok) => {
                  if (!ok) setNote(audioFailure());
                });
              }}
            >
              <Volume2 className="size-5" aria-hidden="true" />
            </button>
          </div>
          {show ? (
            <div className="mt-4 border-t border-rule pt-4">
              <p className="text-lg">{card.it}</p>
              {card.example ? <p className="mt-2 text-muted italic">{card.example}</p> : null}
            </div>
          ) : (
            <QuietButton className="mt-6" onClick={() => setShow(true)}>
              Mostra il significato
            </QuietButton>
          )}
          <div className="mt-5 grid grid-cols-2 gap-2">
            {GRADES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => grade(item.id)}
                className="h-11 rounded-full border border-rule bg-paper text-sm font-semibold"
              >
                {item.label}
              </button>
            ))}
          </div>
        </Panel>
      ) : (
        <Panel>
          <h2 className="text-2xl">Niente in scadenza</h2>
          <p className="mt-2 text-muted">
            {newLimit
              ? "Hai già visto le parole nuove di oggi: quelle che restano nel mazzo arrivano domani. Puoi comunque rivedere le carte già iniziate."
              : "Aggiungi una parola che vuoi rivedere, oppure torna più tardi."}
          </p>
        </Panel>
      )}

      <Panel>
        <h2 className="text-xl">Nuova parola</h2>
        <div className="mt-3 flex flex-col gap-2">
          <input
            value={en}
            onChange={(event) => setEn(event.target.value)}
            placeholder="Inglese"
            aria-label="Parola in inglese"
            className="h-11 rounded-xl border border-rule bg-paper px-3"
          />
          <input
            value={it}
            onChange={(event) => setIt(event.target.value)}
            placeholder="Italiano"
            aria-label="Traduzione in italiano"
            className="h-11 rounded-xl border border-rule bg-paper px-3"
          />
          <input
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Tema, per esempio cucina"
            aria-label="Tema delle parole"
            className="h-11 rounded-xl border border-rule bg-paper px-3"
          />
          <QuietButton onClick={() => void createWords()} disabled={busy}>
            {busy ? `${activeAiLabel()} sta scrivendo…` : `Crea parole con ${activeAiLabel()}`}
          </QuietButton>
          <QuietButton onClick={saveWord}>
            <Plus className="size-4" aria-hidden="true" />
            Metti in ripasso
          </QuietButton>
          {note ? <p className="text-sm text-muted">{note}</p> : null}
        </div>
      </Panel>
    </div>
  );
}
