import { useSyncExternalStore } from 'react'

export type Article = {
  id: string
  slug: string
  title: string
  category: string
  summary: string
  body: string
  updatedAt: string
}

const STORAGE_KEY = 'hra.articles'
const listeners = new Set<() => void>()
let cache: Article[] | null = null

function load(): Article[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    cache = raw ? (JSON.parse(raw) as Article[]) : []
  } catch {
    cache = []
  }
  return cache
}

function save(next: Article[]) {
  cache = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable; keep in-memory only
  }
  listeners.forEach((l) => l())
}

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export function addArticle(input: Pick<Article, 'title' | 'category' | 'summary' | 'body'>): Article {
  const existing = load()
  const base = slugify(input.title) || 'article'
  let slug = base
  for (let i = 2; existing.some((a) => a.slug === slug); i++) slug = `${base}-${i}`
  const article: Article = {
    ...input,
    id: crypto.randomUUID(),
    slug,
    updatedAt: new Date().toISOString(),
  }
  save([article, ...existing])
  return article
}

export function deleteArticle(id: string) {
  save(load().filter((a) => a.id !== id))
}

export function useArticles(): Article[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    load,
  )
}
