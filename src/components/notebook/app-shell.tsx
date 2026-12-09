import { useEffect, useState } from "react";
import { BookOpen, Headphones, Library, MessageCircle, NotebookPen, PenLine, Settings } from "lucide-react";
import { useNotebook } from "@/lib/notebook/store";
import type { Screen } from "@/lib/notebook/types";
import { ErrorsScreen } from "./errors-screen";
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
  { id: "errors", label: "Errori", icon: NotebookPen },
];

export function AppShell() {
  const screen = useNotebook((s) => s.screen);
  const setScreen = useNotebook((s) => s.setScreen);
  const theme = useNotebook((s) => s.settings.theme);
  const hydrate = useNotebook((s) => s.hydrate);
  const addMinutes = useNotebook((s) => s.addMinutes);
  const streak = useNotebook((s) => s.stats.streak);
  const openErrors = useNotebook((s) => s.errors.filter((e) => !e.done).length);
  const [keyboard, setKeyboard] = useState(false);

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

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const sync = () => {
      const covered = window.innerHeight - viewport.height - viewport.offsetTop;
      setKeyboard(covered > 80);
    };
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, []);

  return (
    <div data-theme={theme} className="min-h-dvh w-full bg-paper text-ink">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-paper">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-pen opacity-70" aria-hidden="true" />
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-rule bg-paper px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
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
        <main className={keyboard ? "flex-1 px-5 pt-5 pb-6" : "flex-1 px-5 pt-5 pb-32"}>
          {screen === "home" ? <HomeScreen /> : null}
          {screen === "words" ? <WordsScreen /> : null}
          {screen === "write" ? <WriteScreen /> : null}
          {screen === "speak" ? <SpeakScreen /> : null}
          {screen === "talk" ? <TalkScreen /> : null}
          {screen === "errors" ? <ErrorsScreen /> : null}
          {screen === "settings" ? <SettingsScreen /> : null}
        </main>
        <nav
          className="fixed inset-x-0 bottom-0 z-10 border-t border-rule bg-card pb-[env(safe-area-inset-bottom)]"
          aria-label="Sezioni"
          hidden={keyboard}
        >
          <div className="mx-auto grid max-w-lg grid-cols-6">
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
                      ? "flex h-16 min-w-0 flex-col items-center justify-center gap-1 px-1 text-[11px] leading-none font-semibold text-pen"
                      : "flex h-16 min-w-0 flex-col items-center justify-center gap-1 px-1 text-[11px] leading-none font-semibold text-muted"
                  }
                >
                  <span className="relative">
                    <Icon className="size-5" aria-hidden="true" />
                    {item.id === "errors" && openErrors > 0 ? (
                      <span className="absolute -top-2 -right-3 flex min-w-5 items-center justify-center rounded-full bg-pen px-1 text-[10px] leading-5 font-bold text-paper">
                        {openErrors > 99 ? "99+" : openErrors}
                      </span>
                    ) : null}
                  </span>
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
