import { useEffect } from "react";
import { BookOpen, Headphones, Library, MessageCircle, PenLine, Settings } from "lucide-react";
import { useNotebook } from "@/lib/notebook/store";
import type { Screen } from "@/lib/notebook/types";
import { HomeScreen } from "./home-screen";
import { SettingsScreen } from "./settings-screen";
import { SpeakScreen } from "./speak-screen";
import { TalkScreen } from "./talk-screen";
import { WordsScreen } from "./words-screen";
import { WriteScreen } from "./write-screen";

const NAV: { id: Screen; label: string; icon: typeof BookOpen }[] = [
  { id: "home", label: "Oggi", icon: BookOpen },
  { id: "words", label: "Parole", icon: Library },
  { id: "write", label: "Scrivi", icon: PenLine },
  { id: "speak", label: "Ascolta", icon: Headphones },
  { id: "talk", label: "Dialoghi", icon: MessageCircle },
];

export function AppShell() {
  const screen = useNotebook((s) => s.screen);
  const setScreen = useNotebook((s) => s.setScreen);
  const theme = useNotebook((s) => s.settings.theme);
  const hydrate = useNotebook((s) => s.hydrate);
  const addMinutes = useNotebook((s) => s.addMinutes);
  const streak = useNotebook((s) => s.stats.streak);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const studying = screen === "words" || screen === "write" || screen === "speak" || screen === "talk";
    if (!studying) return;
    let start = document.hidden ? 0 : performance.now();
    let pending = 0;
    const flush = () => {
      if (start) pending += Math.max(0, performance.now() - start);
      start = !document.hidden && studying ? performance.now() : 0;
      const whole = Math.floor(pending / 60_000);
      if (whole > 0) {
        pending -= whole * 60_000;
        addMinutes(whole);
      }
    };
    const timer = window.setInterval(flush, 20_000);
    const onHide = () => {
      if (document.hidden) {
        if (start) pending += performance.now() - start;
        start = 0;
      } else {
        start = performance.now();
      }
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      flush();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [screen, addMinutes]);

  return (
    <div data-theme={theme} className="min-h-dvh bg-paper text-ink">
      <div className="relative mx-auto flex min-h-dvh max-w-lg flex-col border-x border-rule bg-paper">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-pen opacity-70" aria-hidden="true" />
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-rule bg-paper px-5 py-3">
          <div>
            <p className="font-display text-2xl leading-none">Quaderno</p>
            <p className="text-xs text-muted">
              {streak ? `${streak} ${streak === 1 ? "giorno" : "giorni"} di fila` : "Inglese, con calma"}
            </p>
          </div>
          <button
            type="button"
            aria-label="Impostazioni"
            aria-current={screen === "settings" ? "page" : undefined}
            onClick={() => setScreen(screen === "settings" ? "home" : "settings")}
            className="inline-flex size-11 items-center justify-center rounded-full border border-rule bg-card"
          >
            <Settings className="size-5" aria-hidden="true" />
          </button>
        </header>
        <main className="flex-1 px-5 pt-5 pb-32">
          {screen === "home" ? <HomeScreen /> : null}
          {screen === "words" ? <WordsScreen /> : null}
          {screen === "write" ? <WriteScreen /> : null}
          {screen === "speak" ? <SpeakScreen /> : null}
          {screen === "talk" ? <TalkScreen /> : null}
          {screen === "settings" ? <SettingsScreen /> : null}
        </main>
        <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-rule bg-card" aria-label="Sezioni">
          <div className="mx-auto grid max-w-lg grid-cols-5">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-pen"
                      : "flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted"
                  }
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
