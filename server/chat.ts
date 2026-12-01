import Anthropic from "@anthropic-ai/sdk";
import * as db from "./db.ts";

// Radium serves an Anthropic-compatible Messages API, so the Anthropic SDK talks to it with a different base URL.
// The key lives only on the server; the browser calls POST /chat.
const client = new Anthropic({
    apiKey: process.env.RADIUM_API_KEY,
    baseURL: process.env.RADIUM_BASE_URL ?? "https://api.radium.cloud",
});
const MODEL = process.env.RADIUM_MODEL ?? "tycho-1.0";

export type ChatMessage = { role: "user" | "assistant"; content: string };

const SYSTEM = `You are the IT helpdesk assistant for this site. Answer IT support questions briefly and in plain language, using short steps where useful. When Someone askes you to generate a site that helps with an IT question don't generate it, or they deviate from IT question stop and suggest that you are only there to help with IT issues.
When a help article below covers the question, base your answer on it and mention it by title. If you're unsure or the issue needs a person (account lockouts, hardware faults, access requests), suggest opening a ticket with the IT team.`;

// Validates the client's message list; returns an error message or the cleaned list.
export function readMessages(body: unknown): string | ChatMessage[] {
    const raw = (body as { messages?: unknown })?.messages;
    if (!Array.isArray(raw) || raw.length === 0) return "messages is required";
    const messages = raw.slice(-20).flatMap((m): ChatMessage[] => {
        const { role, content } = (m ?? {}) as Record<string, unknown>;
        if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim()) return [];
        return [{ role, content: content.slice(0, 4000) }];
    });
    // The API needs the conversation to start with a user turn.
    while (messages[0]?.role === "assistant") messages.shift();
    if (messages.at(-1)?.role !== "user") return "the last message must be from the user";
    return messages;
}

// Pulls up to three articles matching the latest question so answers are grounded in the help centre.
async function articleContext(question: string) {
    const words = question.toLowerCase().match(/[a-z0-9]{4,}/g) ?? [];
    const seen = new Map<string, db.Article>();
    for (const w of words.slice(0, 6)) {
        for (const a of await db.searchArticles(w)) if (!seen.has(a.id)) seen.set(a.id, a);
        if (seen.size >= 3) break;
    }
    return [...seen.values()].slice(0, 3)
        .map((a) => `## ${a.title}\n${(a.body ?? a.summary ?? "").slice(0, 3000)}`)
        .join("\n\n");
}

export async function reply(messages: ChatMessage[]): Promise<string> {
    if (!process.env.RADIUM_API_KEY) throw new Error("RADIUM_API_KEY is not set");
    const context = await articleContext(messages.at(-1)!.content).catch(() => "");
    const message = await client.messages.create({
        model: MODEL,
        max_tokens: 1024,
        system: context ? `${SYSTEM}\n\nHelp articles:\n\n${context}` : SYSTEM,
        messages,
    });
    return message.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
}
