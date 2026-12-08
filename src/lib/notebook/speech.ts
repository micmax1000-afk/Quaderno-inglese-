import { Capacitor } from "@capacitor/core";

const AUDIO_FAIL =
  "Non sento la voce. Alza il volume dei contenuti multimediali e controlla che Android abbia una voce inglese.";

export function audioFailure() {
  return AUDIO_FAIL;
}

function clampRate(rate: number) {
  if (!Number.isFinite(rate)) return 1;
  return Math.min(1.4, Math.max(0.5, rate));
}

async function englishLang() {
  const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
  try {
    const { languages } = await TextToSpeech.getSupportedLanguages();
    const tags = languages.map((tag) => tag.toLowerCase());
    if (tags.includes("en-gb")) return "en-GB";
    if (tags.includes("en-us")) return "en-US";
    const any = languages.find((tag) => tag.toLowerCase().startsWith("en"));
    return any ?? "en-US";
  } catch {
    return "en-US";
  }
}

async function speakNative(text: string, rate: number) {
  const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
  const lang = await englishLang();
  let last = "";
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await TextToSpeech.stop().catch(() => undefined);
      await TextToSpeech.speak({
        text,
        lang,
        rate: clampRate(rate),
        pitch: 1,
        volume: 1,
      });
      return true;
    } catch (error) {
      last = error instanceof Error ? error.message : "";
      if (!/not yet initialized|not available/i.test(last) && attempt > 0) break;
      await new Promise((resolve) => window.setTimeout(resolve, 350));
    }
  }
  if (/not supported/i.test(last)) {
    try {
      await TextToSpeech.speak({ text, lang: "en-US", rate: clampRate(rate), volume: 1 });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

function speakWeb(text: string, rate: number) {
  const synth = window.speechSynthesis;
  if (!synth) return false;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-GB";
  utter.rate = clampRate(rate);
  const voice = synth.getVoices().find((item) => item.lang.toLowerCase().startsWith("en"));
  if (voice) utter.voice = voice;
  synth.cancel();
  synth.resume();
  synth.speak(utter);
  window.setTimeout(() => {
    if (synth.paused) synth.resume();
  }, 150);
  return true;
}

export async function speakEnglish(text: string, rate: number) {
  const line = text.trim();
  if (!line || typeof window === "undefined") return false;
  if (Capacitor.isNativePlatform()) return speakNative(line, rate);
  return speakWeb(line, rate);
}

type Rec = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function startDictation(
  onText: (text: string) => void,
  onEnd: () => void,
  onFail?: (message: string) => void,
) {
  if (typeof window === "undefined") return null;
  if (Capacitor.isNativePlatform()) {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      onEnd();
    };
    void (async () => {
      try {
        const { SpeechRecognition } = await import("@capacitor-community/speech-recognition");
        const perm = await SpeechRecognition.requestPermissions();
        if (perm.speechRecognition !== "granted") {
          onFail?.("Consenti il microfono per dettare. Puoi anche scrivere la frase.");
          finish();
          return;
        }
        const result = await SpeechRecognition.start({
          language: "en-US",
          maxResults: 1,
          popup: true,
          partialResults: false,
          prompt: "Parla in inglese",
        });
        const heard = result.matches?.[0]?.trim() ?? "";
        if (heard) onText(heard);
      } catch {
        // L'utente ha chiuso il microfono.
      } finally {
        finish();
      }
    })();
    return {
      stop: () => {
        void import("@capacitor-community/speech-recognition").then(({ SpeechRecognition }) =>
          SpeechRecognition.stop(),
        );
        finish();
      },
    };
  }
  const host = window as Window & {
    SpeechRecognition?: new () => Rec;
    webkitSpeechRecognition?: new () => Rec;
  };
  const Ctor = host.SpeechRecognition || host.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (event) => {
    const text = event.results[0]?.[0]?.transcript ?? "";
    if (text) onText(text);
  };
  rec.onerror = () => onEnd();
  rec.onend = () => onEnd();
  try {
    rec.start();
  } catch {
    return null;
  }
  return rec;
}
