import { readOpenRouterKey, readOpenRouterModel } from "./api-key";

const URL = "https://openrouter.ai/api/v1/chat/completions";

export async function openRouterText(system: string, user: string, temperature = 0.4) {
  const key = readOpenRouterKey();
  if (!key) throw new Error("Incolla la chiave OpenRouter in Impostazioni.");
  let res: Response;
  try {
    res = await fetch(URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${key}`,
        "X-Title": "Quaderno",
      },
      body: JSON.stringify({
        model: readOpenRouterModel(),
        temperature,
        max_tokens: 900,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
  } catch {
    throw new Error("Non riesco a raggiungere OpenRouter.");
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error("La chiave OpenRouter non è valida, oppure questo modello non è abilitato.");
  }
  if (res.status === 429) throw new Error("Limite OpenRouter raggiunto. Riprova tra poco.");
  if (!res.ok) throw new Error("OpenRouter non è disponibile adesso.");
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = body.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) throw new Error("Risposta vuota da OpenRouter.");
  return text;
}
