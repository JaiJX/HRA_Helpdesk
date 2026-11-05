import type { Article } from './articles'

/** Rank articles for a free-text query: title hits first, then category/summary, then body. */
export function searchArticles(articles: Article[], query: string): Article[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return articles

  const scored = articles
    .map((a) => {
      const title = a.title.toLowerCase()
      const meta = `${a.category} ${a.summary}`.toLowerCase()
      const body = a.body.toLowerCase()
      let score = 0
      for (const t of terms) {
        if (title.includes(t)) score += 3
        else if (meta.includes(t)) score += 2
        else if (body.includes(t)) score += 1
        else return null
      }
      return { a, score }
    })
    .filter((x): x is { a: Article; score: number } => x !== null)

  return scored.sort((x, y) => y.score - x.score).map((x) => x.a)
}

export function categoriesOf(articles: Article[]): string[] {
  return [...new Set(articles.map((a) => a.category.trim()).filter(Boolean))]
}
