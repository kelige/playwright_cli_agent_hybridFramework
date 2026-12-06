import "dotenv/config";

/**
 * Minimal provider-agnostic AI client.
 *
 * Speaks the OpenAI-compatible `/chat/completions` contract, so the same code
 * works with OpenAI, Azure OpenAI, OpenRouter, Groq, vLLM or a local Ollama.
 * No SDK dependency: Node's built-in `fetch` is enough.
 *
 * Every call fails soft. A missing key, a network error or a malformed answer
 * returns `{ ok: false }` instead of throwing, because AI assistance must never
 * break a test run.
 */

export type AiMessage = { role: "system" | "user" | "assistant"; content: string };

export type AiResponse =
  | { ok: true; text: string; model: string }
  | { ok: false; reason: string };

const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_MODEL = "gpt-4o-mini";
const DEFAULT_TIMEOUT_MS = 60_000;

/** Configured API base URL without a trailing slash. */
function baseUrl(): string {
  return (process.env.DVS_AI_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

/** Configured model name. */
export function aiModel(): string {
  return process.env.DVS_AI_MODEL?.trim() || DEFAULT_MODEL;
}

/** Configured API key, or empty string. */
function apiKey(): string {
  return process.env.DVS_AI_API_KEY?.trim() || "";
}

/** True when an API key is configured. */
export function aiEnabled(): boolean {
  return apiKey().length > 0;
}

/** Human-readable reason AI is unavailable, or empty when it is available. */
export function aiUnavailableReason(): string {
  return aiEnabled() ? "" : "DVS_AI_API_KEY is not set";
}

/**
 * Sends one chat completion and returns the assistant text.
 * @param messages - Conversation, system prompt first
 * @param options - Temperature and token budget
 * @returns The completion, or a failure reason
 */
export async function aiComplete(
  messages: AiMessage[],
  options: { temperature?: number; maxTokens?: number } = {},
): Promise<AiResponse> {
  if (!aiEnabled()) return { ok: false, reason: aiUnavailableReason() };

  const controller = new AbortController();
  const timeoutMs = Number(process.env.DVS_AI_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS);
  const timer = setTimeout(() => controller.abort(), Number.isFinite(timeoutMs) ? timeoutMs : DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl()}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey()}`,
      },
      body: JSON.stringify({
        model: aiModel(),
        messages,
        temperature: options.temperature ?? 0.2,
        max_tokens: options.maxTokens ?? 1_200,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = (await response.text().catch(() => "")).slice(0, 300);
      return { ok: false, reason: `HTTP ${response.status} ${detail}`.trim() };
    }

    const body = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = body.choices?.[0]?.message?.content?.trim() ?? "";
    return text
      ? { ok: true, text, model: aiModel() }
      : { ok: false, reason: "The model returned an empty completion." };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : String(error) };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Extracts the first JSON object or array from a model answer, tolerating a
 * fenced code block or surrounding prose.
 * @param text - Raw completion
 * @returns Parsed value, or null when no valid JSON is present
 */
export function parseJsonLoose<T>(text: string): T | null {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  const candidate = fenced ? fenced[1] : text;
  const objectStart = candidate.indexOf("{");
  const objectEnd = candidate.lastIndexOf("}");
  const arrayStart = candidate.indexOf("[");
  const arrayEnd = candidate.lastIndexOf("]");

  const hasObject = objectStart >= 0 && objectEnd > objectStart;
  const hasArray = arrayStart >= 0 && arrayEnd > arrayStart;
  const useArray = hasArray && (!hasObject || arrayStart < objectStart);
  const slice = useArray
    ? candidate.slice(arrayStart, arrayEnd + 1)
    : hasObject
      ? candidate.slice(objectStart, objectEnd + 1)
      : candidate;

  try {
    return JSON.parse(slice) as T;
  } catch {
    return null;
  }
}
