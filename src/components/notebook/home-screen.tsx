import { ArrowRight, Flame } from "lucide-react";
import { WRITE_PROMPTS } from "@/lib/notebook/content";
import { todaysCards } from "@/lib/notebook/daily";
import { useNotebook } from "@/lib/notebook/store";
import { Panel, PrimaryButton, QuietButton } from "./ui";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Buongiorno";
  if (hour < 18) return "Buon pomeriggio";
  return "Buonasera";
}

export function HomeScreen() {
  const settings = useNotebook((s) => s.settings);
  const cards = useNotebook((s) => s.cards);
  const stats = useNotebook((s) => s.stats);
  const setScreen = useNotebook((s) => s.setScreen);
  const writings = useNotebook((s) => s.writings);
  const recent = writings.slice(0, 3);
  const due = todaysCards(cards, settings.level).length;
  const todayKey = new Date().toISOString().slice(0, 10);
  const minutesToday = stats.days[todayKey] ?? 0;
  const goal = settings.dailyGoalMinutes || 10;
  const goalPct = Math.min(100, Math.round((minutesToday / goal) * 100));
  const prompt =
    WRITE_PROMPTS.find((item) => item.level === settings.level) ?? WRITE_PROMPTS[0];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-muted">{greeting()}</p>
        <h1 className="mt-1 font-display text-4xl text-ink">Il quaderno di oggi</h1>
        <p className="mt-2 text-muted">
          Livello {settings.level}. Le parole e i testi restano su questo dispositivo.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat value={String(stats.streak)} label="giorni" />
        <Stat value={String(stats.minutes)} label="minuti" />
        <Stat value={String(due)} label="da fare" />
      </div>

      <Panel>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">Obiettivo di oggi</p>
        <p className="mt-1 text-sm">
          {minutesToday} di {goal} minuti{minutesToday >= goal ? " — obiettivo raggiunto" : ""}
        </p>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-rule"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={Math.min(minutesToday, goal)}
          aria-label={`Obiettivo giornaliero: ${minutesToday} di ${goal} minuti`}
        >
          <div className="h-full rounded-full bg-pen" style={{ width: `${goalPct}%` }} />
        </div>
      </Panel>

      <Panel>
        <div className="flex items-center gap-2 text-pen">
          <Flame className="size-4" aria-hidden="true" />
          <Fieldish>{due ? `${Math.min(due, 8)} parole in scadenza` : "Niente in scadenza"}</Fieldish>
        </div>
        <p className="mt-2 text-ink">
          {due
            ? "Una sessione corta: guarda la parola, poi dimmi se la sapevi."
            : "Puoi aggiungere una parola tua oppure scrivere un testo."}
        </p>
        <PrimaryButton className="mt-4" onClick={() => setScreen(due ? "words" : "write")}>
          {due ? "Ripassa" : "Scrivi"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </PrimaryButton>
      </Panel>

      <Panel>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">Tema di scrittura</p>
        <h2 className="mt-1 text-2xl">{prompt.title}</h2>
        <p className="mt-1 text-muted">{prompt.promptIt}</p>
        <QuietButton className="mt-4" onClick={() => setScreen("write")}>
          Apri il tema
        </QuietButton>
      </Panel>

      {recent.length ? (
        <Panel>
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Testi recenti</p>
          <ul className="mt-3 flex flex-col gap-3">
            {recent.map((entry) => {
              const title = WRITE_PROMPTS.find((item) => item.id === entry.promptId)?.title ?? "Testo";
              return (
                <li key={entry.id}>
                  <p className="text-sm font-semibold">
                    {title} · {entry.offlineScore}
                  </p>
                  <p className="line-clamp-2 text-sm text-muted">{entry.text}</p>
                </li>
              );
            })}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-rule bg-card px-3 py-3">
      <p className="font-display text-2xl tabular-nums text-ink">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

function Fieldish({ children }: { children: string }) {
  return <p className="text-sm font-semibold">{children}</p>;
}
