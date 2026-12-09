import type { Level } from "./types";
import type { ListenItem, WritePrompt } from "./content";
import { readNvidiaKey, readNvidiaModel, readTutorApi } from "./api-key";
import { openRouterText } from "./openrouter";

const URL = "https://integrate.api.nvidia.com/v1/chat/completions";

function clip(value: string, max: number) {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > max ? text.slice(0, max) : text;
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
    throw new Error("Non riesco a leggere la risposta del tutor.");
  }
}

export function activeAiLabel() {
  return readTutorApi() === "openrouter" ? "OpenRouter" : "NVIDIA";
}

export async function testProviderConnection(provider: "openrouter" | "nvidia") {
  const system = "You are a connection check. Reply with exactly: OK";
  const user = "Say OK.";
  if (provider === "openrouter") {
    await openRouterText(system, user, 0);
  } else {
    await nvidiaText(system, user, 0);
  }
  return provider === "openrouter" ? "OpenRouter" : "NVIDIA";
}

async function complete(system: string, user: string) {
  if (readTutorApi() === "openrouter") {
    const text = await openRouterText(system, user, 0.7);
    return extractJson(text);
  }
  const text = await nvidiaText(system, user, 0.7);
  return extractJson(text);
}

export async function nvidiaText(system: string, user: string, temperature = 0.4) {
  const key = readNvidiaKey();
  if (!key) throw new Error("Incolla la chiave NVIDIA in Impostazioni.");
  let res: Response;
  try {
    res = await fetch(URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: readNvidiaModel(),
        temperature,
        max_tokens: 900,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
  } catch {
    throw new Error("Non riesco a raggiungere NVIDIA.");
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error("La chiave NVIDIA non è valida, oppure questo modello non è abilitato.");
  }
  if (res.status === 429) throw new Error("Limite NVIDIA raggiunto. Riprova tra poco.");
  if (!res.ok) throw new Error("NVIDIA non è disponibile adesso.");
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = body.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) throw new Error("Risposta vuota da NVIDIA.");
  return text;
}

export async function generateWords(level: Level, topic: string) {
  const data = await complete(
    "You write English study cards for Italian learners. Return ONLY JSON.",
    [
      `CEFR ${level}.`,
      topic.trim() ? `Topic: ${clip(topic, 80)}.` : "Everyday words the learner does not already know.",
      'JSON shape: {"words":[{"en":"","it":"","example":""}]}',
      "Six items. en is one English word or short phrase. it is the Italian meaning. example is one simple English sentence that uses en.",
      "No names, no duplicates, no markdown.",
    ].join(" "),
  );
  const rows = Array.isArray(data.words) ? data.words : [];
  return rows
    .map((row) => {
      const item = row as { en?: unknown; it?: unknown; example?: unknown };
      return {
        en: clip(String(item.en ?? ""), 80),
        it: clip(String(item.it ?? ""), 80),
        example: clip(String(item.example ?? ""), 180),
      };
    })
    .filter((item) => item.en && item.it)
    .slice(0, 8);
}

export async function generateSentences(level: Level): Promise<ListenItem[]> {
  const data = await complete(
    "You write short spoken English for Italian learners. Return ONLY JSON.",
    [
      `CEFR ${level}. Four natural sentences, 6 to 14 words each.`,
      'JSON shape: {"sentences":[{"en":"","it":""}]}',
      "it is the Italian meaning. No names, no markdown.",
    ].join(" "),
  );
  const rows = Array.isArray(data.sentences) ? data.sentences : [];
  return rows
    .map((row, index) => {
      const item = row as { en?: unknown; it?: unknown };
      const en = clip(String(item.en ?? ""), 180);
      const it = clip(String(item.it ?? ""), 180);
      return { id: `nv-${Date.now()}-${index}`, level, en, it };
    })
    .filter((item) => item.en && item.it)
    .slice(0, 4);
}

export async function generatePrompt(level: Level): Promise<WritePrompt> {
  const data = await complete(
    "You invent one short English writing task for an Italian learner. Return ONLY JSON.",
    [
      `CEFR ${level}.`,
      'JSON shape: {"title":"","promptIt":"","tips":["",""],"keywords":["",""],"example":""}',
      "title is a short Italian label. promptIt is the task in Italian, one or two sentences.",
      "tips are two short Italian hints. keywords are three English words the answer should use.",
      "example is a model answer in English, two or three sentences, at that level.",
    ].join(" "),
  );
  const tips = Array.isArray(data.tips) ? data.tips.map((tip) => clip(String(tip), 120)).filter(Boolean) : [];
  const keywords = Array.isArray(data.keywords)
    ? data.keywords.map((word) => clip(String(word), 40)).filter(Boolean)
    : [];
  const prompt: WritePrompt = {
    id: `nv-write-${Date.now()}`,
    level,
    title: clip(String(data.title ?? "Tema nuovo"), 60) || "Tema nuovo",
    promptIt: clip(String(data.promptIt ?? ""), 280),
    tips: tips.slice(0, 3),
    keywords: keywords.slice(0, 5),
    example: clip(String(data.example ?? ""), 400),
  };
  if (!prompt.promptIt || !prompt.example) throw new Error("Il tema arrivato dal tutor è incompleto.");
  return prompt;
}
