import type { Level, TutorError, TutorResponse } from "./types";
import { readApiKey, readOpenRouterModel, readTutorApi } from "./api-key";
import { nvidiaText } from "./nvidia";

export type AskInput = {
  task: "write" | "repeat" | "chat";
  level: Level;
  text: string;
  context: string;
  example: string;
  history: { role: "user" | "assistant"; text: string }[];
};

function clip(value: string, max: number) {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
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

function shape(data: Record<string, unknown>): TutorResponse {
  const scoreRaw = Number(data.score);
  const errors = Array.isArray(data.errors)
    ? data.errors
        .map((item) => {
          const row = item as Partial<TutorError>;
          return {
            original: clip(String(row.original ?? ""), 160),
            correction: clip(String(row.correction ?? ""), 160),
            rule: clip(String(row.rule ?? ""), 180),
          };
        })
        .filter((row) => row.original || row.correction)
        .slice(0, 5)
    : [];
  const tips = Array.isArray(data.tips)
    ? data.tips.map((item) => clip(String(item), 160)).filter(Boolean).slice(0, 4)
    : [];
  return {
    ok: true,
    cached: false,
    score: Number.isFinite(scoreRaw) ? Math.max(0, Math.min(100, Math.round(scoreRaw))) : null,
    corrected: clip(String(data.corrected ?? ""), 700),
    translation: clip(String(data.translation ?? ""), 700),
    praise: clip(String(data.praise ?? ""), 240),
    tips,
    errors,
    reply: clip(String(data.reply ?? ""), 500),
  };
}

function prompt(input: AskInput) {
  const system = [
    `You are an English teacher for an Italian learner at CEFR ${input.level}.`,
    "Tone: clear, kind, brief. Corrections and tips in Italian. Model English only in corrected/reply.",
    "Stay on the exercise. Do not invent biography, links, or extra tasks.",
    "Return ONLY JSON with keys: score (0-100 or null), corrected, translation, praise, tips (array), errors (array of {original, correction, rule}), reply.",
    "For chat, reply is your next English line (max 2 sentences) and translation is Italian.",
    "For write and repeat, reply can be empty. Name the rule, do not only give a mark.",
  ].join(" ");
  const history = input.history.map((turn) => `${turn.role}: ${turn.text}`).join("\n");
  const user = [
    `Task: ${input.task}`,
    input.context ? `Context: ${input.context}` : "",
    input.example ? `Model: ${input.example}` : "",
    history ? `Recent dialogue:\n${history}` : "",
    `Learner text:\n${input.text}`,
  ]
    .filter(Boolean)
    .join("\n");
  return { system, user };
}

function fromText(text: string): TutorResponse {
  try {
    return shape(extractJson(text));
  } catch {
    return { ok: false, error: "Non riesco a leggere la correzione." };
  }
}

async function askOpenRouter(input: AskInput): Promise<TutorResponse> {
  const apiKey = readApiKey();
  if (!apiKey) {
    return { ok: false, error: "Il tutor usa OpenRouter. Incolla la chiave in Impostazioni." };
  }
  const { system, user } = prompt(input);
  let res: Response;
  try {
    res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "X-Title": "Quaderno",
      },
      body: JSON.stringify({
        model: readOpenRouterModel(),
        temperature: 0.3,
        max_tokens: 700,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
  } catch {
    return { ok: false, error: "Non riesco a raggiungere OpenRouter da questo telefono." };
  }
  if (res.status === 401 || res.status === 403) return { ok: false, error: "La chiave OpenRouter non è valida." };
  if (res.status === 429) return { ok: false, error: "Limite della chiave OpenRouter raggiunto. Riprova tra poco." };
  if (!res.ok) return { ok: false, error: "OpenRouter non è disponibile adesso." };
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = body.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) return { ok: false, error: "Risposta vuota da OpenRouter." };
  return fromText(text);
}

async function askNvidia(input: AskInput): Promise<TutorResponse> {
  const { system, user } = prompt(input);
  try {
    const text = await nvidiaText(system, user, 0.3);
    return fromText(text);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "NVIDIA non risponde." };
  }
}

export async function ask(input: AskInput): Promise<TutorResponse> {
  if (readTutorApi() === "openrouter") return askOpenRouter(input);
  return askNvidia(input);
}
