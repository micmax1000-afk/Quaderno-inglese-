import { createServerFn } from "@tanstack/react-start";
import type { Level, TutorError, TutorResponse } from "./types";

type Task = "write" | "repeat" | "chat";

type Input = {
  task: Task;
  level: Level;
  text: string;
  context: string;
  example: string;
  history: { role: "user" | "assistant"; text: string }[];
};

const cache = new Map<string, TutorResponse>();
const hits: number[] = [];

function clip(value: string, max: number) {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function allow() {
  const now = Date.now();
  while (hits.length && hits[0] < now - 10 * 60 * 1000) hits.shift();
  if (hits.length >= 30) return false;
  hits.push(now);
  return true;
}

function remember(key: string, value: TutorResponse) {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, value);
  while (cache.size > 40) {
    const first = cache.keys().next().value;
    if (!first) break;
    cache.delete(first);
  }
}

function asLevel(value: unknown): Level {
  return value === "A2" || value === "B1" || value === "B2" ? value : "A1";
}

function asTask(value: unknown): Task {
  return value === "repeat" || value === "chat" ? value : "write";
}

function extractJson(raw: string): Record<string, unknown> {
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
    throw new Error("bad json");
  }
}

function errorsOf(value: unknown): TutorError[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const row = item as Partial<TutorError>;
      return {
        original: clip(String(row.original ?? ""), 160),
        correction: clip(String(row.correction ?? ""), 160),
        rule: clip(String(row.rule ?? ""), 180),
      };
    })
    .filter((row) => row.original || row.correction)
    .slice(0, 5);
}

function tipsOf(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => clip(String(item), 160)).filter(Boolean).slice(0, 4);
}

function shape(data: Record<string, unknown>, cached: boolean): TutorResponse {
  const scoreRaw = Number(data.score);
  return {
    ok: true,
    cached,
    score: Number.isFinite(scoreRaw) ? Math.max(0, Math.min(100, Math.round(scoreRaw))) : null,
    corrected: clip(String(data.corrected ?? ""), 700),
    translation: clip(String(data.translation ?? ""), 700),
    praise: clip(String(data.praise ?? ""), 240),
    tips: tipsOf(data.tips),
    errors: errorsOf(data.errors),
    reply: clip(String(data.reply ?? ""), 500),
  };
}

type ModelConfig = {
  url: string;
  apiKey: string;
  model: string;
  extraHeaders?: Record<string, string>;
};

async function callModel(config: ModelConfig, system: string, user: string) {
  let last = "Il tutor non risponde.";
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(config.url, {
        method: "POST",
        signal: AbortSignal.timeout(12_000),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
          ...(config.extraHeaders ?? {}),
        },
        body: JSON.stringify({
          model: config.model,
          temperature: 0.3,
          max_tokens: 550,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
      });
      if (res.status === 429 || res.status >= 500) {
        last = res.status === 429 ? "Limite del tutor raggiunto. Riprova tra poco." : "Il tutor è momentaneamente assente.";
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 700));
          continue;
        }
        throw new Error(last);
      }
      if (!res.ok) throw new Error("Il tutor non è disponibile adesso.");
      const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const text = body.choices?.[0]?.message?.content ?? "";
      if (!text.trim()) throw new Error("Risposta vuota dal tutor.");
      return text;
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      if (name === "TimeoutError" || name === "AbortError") last = "Il tutor ha impiegato troppo. La correzione offline resta valida.";
      else if (error instanceof Error && error.message) last = error.message;
      const retry = attempt === 0 && /Limite|assente|troppo|fetch|network/i.test(last);
      if (retry) {
        await new Promise((resolve) => setTimeout(resolve, 700));
        continue;
      }
      throw new Error(last);
    }
  }
  throw new Error(last);
}

export const askTutor = createServerFn({ method: "POST" })
  .validator((input: unknown): Input => {
    const data = (input ?? {}) as Partial<Input>;
    const history = Array.isArray(data.history) ? data.history : [];
    return {
      task: asTask(data.task),
      level: asLevel(data.level),
      text: clip(String(data.text ?? ""), 1200),
      context: clip(String(data.context ?? ""), 600),
      example: clip(String(data.example ?? ""), 600),
      history: history.slice(-6).map((turn) => ({
        role: turn?.role === "assistant" ? "assistant" as const : "user" as const,
        text: clip(String(turn?.text ?? ""), 360),
      })),
    };
  })
  .handler(async ({ data }): Promise<TutorResponse> => {
    if (!data.text) return { ok: false, error: "Manca il testo da valutare." };
    const key = hash([data.task, data.level, data.text, data.context, data.example].join("|"));
    const cached = cache.get(key);
    if (cached && cached.ok) return { ...cached, cached: true };

    const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
    const nvidiaKey = process.env.NVIDIA_API_KEY?.trim();
    const modelConfig: ModelConfig | null = openRouterKey
      ? {
          url: "https://openrouter.ai/api/v1/chat/completions",
          apiKey: openRouterKey,
          model: process.env.OPENROUTER_MODEL?.trim() || "meta-llama/llama-3.3-70b-instruct",
          extraHeaders: { "X-Title": "Quaderno" },
        }
      : nvidiaKey
        ? {
            url: "https://integrate.api.nvidia.com/v1/chat/completions",
            apiKey: nvidiaKey,
            model: process.env.NVIDIA_MODEL?.trim() || "meta/llama-3.3-70b-instruct",
          }
        : null;
    if (!modelConfig) {
      return { ok: false, error: "Il tutor non è attivo in questo ambiente. Il quaderno offline funziona lo stesso." };
    }
    if (!allow()) {
      return { ok: false, error: "Hai chiesto troppo al tutor in pochi minuti. Usa la correzione offline e riprova dopo." };
    }

    const system = [
      `You are an English teacher for an Italian learner at CEFR ${data.level}.`,
      "Tone: clear, kind, brief. Corrections and tips in Italian. Model English only in corrected/reply.",
      "Stay on the exercise. Do not invent biography, links, or extra tasks.",
      "Return ONLY JSON with keys: score (0-100 or null), corrected, translation, praise, tips (array), errors (array of {original, correction, rule}), reply.",
      "For chat, reply is your next English line (max 2 sentences) and translation is Italian.",
      "For write and repeat, reply can be empty. Name the rule, do not only give a mark.",
    ].join(" ");

    const history = data.history.map((turn) => `${turn.role}: ${turn.text}`).join("\n");
    const user = [
      `Task: ${data.task}`,
      data.context ? `Context: ${data.context}` : "",
      data.example ? `Model: ${data.example}` : "",
      history ? `Recent dialogue:\n${history}` : "",
      `Learner text:\n${data.text}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const raw = await callModel(modelConfig, system, user);
      const parsed = shape(extractJson(raw), false);
      remember(key, parsed);
      return parsed;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Tutor non disponibile.";
      return { ok: false, error: message };
    }
  });
