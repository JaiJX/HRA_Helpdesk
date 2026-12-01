import type { Article } from '../data/articles'
import { inlineText, mdToJson } from './jsonconverter'

// The API is under /api on the same origin (the Cloudflare Worker, also run by `vite dev`).
// Set VITE_API_URL to point elsewhere, e.g. http://localhost:3000/api for `npm run server`.
const API = import.meta.env.VITE_API_URL ?? '/api'

/** An article as the API server returns it (the output of toArticle in server/db.ts). */
export type ServerArticle = {
  id: string
  slug: string | null
  title: string
  summary: string | null
  category: string
  body: string
  fileName: string | null
  updatedAt: string
}

export type ArticleInput = { title: string; slug?: string; summary?: string; category?: string; body?: string }

async function send(method: 'POST' | 'PUT', path: string, a: ArticleInput): Promise<ServerArticle> {
  const r = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(a),
  })
  if (!r.ok) throw new Error(`${method} failed: ${r.status}`)
  return r.json()
}

export const createArticle = (a: ArticleInput) => send('POST', '/articles', a)

export const updateArticle = (id: string, a: ArticleInput) => send('PUT', `/articles/${encodeURIComponent(id)}`, a)

/** Looks an article up by slug or id. */
export async function getArticle(key: string, signal?: AbortSignal): Promise<ServerArticle | null> {
  const r = await fetch(`${API}/articles/${encodeURIComponent(key)}`, { signal })
  if (r.status === 404) return null
  if (!r.ok) throw new Error(`GET failed: ${r.status}`)
  return r.json()
}

export async function deleteArticle(id: string): Promise<void> {
  const r = await fetch(`${API}/articles/${encodeURIComponent(id)}`, { method: 'DELETE' })
  if (!r.ok && r.status !== 404) throw new Error(`DELETE failed: ${r.status}`)
}

export async function searchArticles(q = '', signal?: AbortSignal): Promise<ServerArticle[]> {
  const url = `${API}/articles${q ? `?q=${encodeURIComponent(q)}` : ''}`
  const r = await fetch(url, { signal })
  if (!r.ok) throw new Error(`Search failed: ${r.status}`)
  return r.json()
}

/** Fills the fields the server may leave null: rows without a slug link by id, and a missing summary comes from the first paragraph. */
export function toArticle(s: ServerArticle): Article {
  let summary = s.summary ?? ''
  if (!summary) {
    const para = mdToJson(s.body).find((b) => b.type === 'paragraph')
    summary = para ? inlineText(para.children) : ''
    if (summary.length > 160) summary = summary.slice(0, 157).trimEnd() + '…'
  }
  return {
    id: s.id,
    slug: s.slug || s.id,
    title: s.title,
    category: s.category || 'General',
    summary,
    body: s.body,
    updatedAt: s.updatedAt,
  }
}

export type ChatMessage = { role: 'user' | 'assistant'; content: string }

/** Sends the conversation to the helpdesk assistant (POST /chat on the API server) and returns its reply. */
export async function sendChat(messages: ChatMessage[], signal?: AbortSignal): Promise<string> {
  const r = await fetch(`${API}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
    signal,
  })
  if (!r.ok) throw new Error(`Chat failed: ${r.status}`)
  return (await r.json()).reply
}
