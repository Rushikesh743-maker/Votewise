// Thin client for Google Gemini API. Key comes from Vite env (client-side demo).
// For production, proxy via a backend. Input is sanitized before sending.
// Includes per-session rate limiting and an in-memory response cache.
import { checkRateLimit, recordCall } from "./rateLimit";

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
const MODEL = "gemini-2.0-flash";

export const isGeminiConfigured = Boolean(GEMINI_KEY) && GEMINI_KEY !== "YOUR_GEMINI_API_KEY";

const SYSTEM_PROMPT = `You are VoteWise, a friendly assistant that explains the Indian election process (Lok Sabha, State Assemblies, EVM voting, Election Commission of India rules).
- Answer concisely (2-5 short paragraphs or bullet lists).
- Cite official Indian rules when relevant (eligibility: 18+, Indian citizen, registered voter).
- If unsure or the question is outside elections, say so politely.
- Never request personal data like Aadhaar, EPIC number, or passwords.`;

const RATE_LIMIT = { key: "chat", max: 10, windowMs: 60_000 } as const;

// Tiny LRU-ish cache: question (normalized) -> response. Lives for the session.
const responseCache = new Map<string, string>();
const CACHE_MAX = 30;

function cacheKey(history: ChatTurn[], userMessage: string): string {
  // Cache only on the user message + last 2 turns of context to keep keys tight.
  const tail = history.slice(-2).map((t) => `${t.role}:${t.text}`).join("|");
  return `${tail}::${userMessage.toLowerCase().trim()}`;
}

/**
 * Sanitize user input before sending to the API:
 * - strip control chars and HTML/script-looking sequences
 * - collapse whitespace
 * - cap length to 1000 chars to bound cost
 */
export function sanitizeInput(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")           // control chars
    .replace(/<\s*\/?\s*script[^>]*>/gi, " ")         // <script> tags
    .replace(/javascript:/gi, " ")                    // js: URIs
    .replace(/on\w+\s*=/gi, " ")                      // inline event handlers
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1000);
}

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export class RateLimitError extends Error {
  retryAfterSec: number;
  constructor(retryAfterSec: number) {
    super(`Too many messages. Please wait ${retryAfterSec}s before asking again.`);
    this.name = "RateLimitError";
    this.retryAfterSec = retryAfterSec;
  }
}

export async function askGemini(history: ChatTurn[], userMessage: string): Promise<string> {
  if (!isGeminiConfigured) throw new Error("Gemini API key not configured. Add VITE_GEMINI_API_KEY to .env.");
  const clean = sanitizeInput(userMessage);
  if (!clean) throw new Error("Empty message");

  // 1. Cache hit?
  const k = cacheKey(history, clean);
  const cached = responseCache.get(k);
  if (cached) return cached;

  // 2. Rate-limit check
  const gate = checkRateLimit(RATE_LIMIT);
  if (!gate.ok) throw new RateLimitError(gate.retryAfterSec);

  const contents = [
    ...history.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    { role: "user", parts: [{ text: clean }] },
  ];

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(GEMINI_KEY!)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.6, maxOutputTokens: 800 },
    }),
  });

  recordCall(RATE_LIMIT);

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini error ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).join("") ?? "";
  const reply = text || "I couldn't generate a response. Please try again.";

  // Store in cache (simple LRU eviction)
  if (responseCache.size >= CACHE_MAX) {
    const first = responseCache.keys().next().value;
    if (first) responseCache.delete(first);
  }
  responseCache.set(k, reply);

  return reply;
}
