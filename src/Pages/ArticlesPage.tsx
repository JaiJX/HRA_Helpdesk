import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ArticleRow from '../components/ArticleRow'
import { useArticles, type Article } from '../data/articles'
import { categoriesOf, searchArticles } from '../data/search'
import { searchArticles as searchServer, toArticle } from '../Utlis/api'

type Remote = { query: string; articles: Article[]; error?: string }

/** Search the API server, waiting 300ms after typing stops. Results are tagged with the query they answer. */
function useServerSearch(q: string) {
  const [remote, setRemote] = useState<Remote | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const rows = await searchServer(q, controller.signal)
        setRemote({ query: q, articles: rows.map(toArticle) })
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setRemote({ query: q, articles: [], error: (e as Error).message })
      }
    }, 300)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [q])

  const current = remote?.query === q
  return {
    articles: current ? remote.articles : [],
    loading: !current,
    error: remote?.error,
  }
}

const mergeById = (a: Article[], b: Article[]) => {
  const seen = new Set(a.map((x) => x.id))
  return [...a, ...b.filter((x) => !seen.has(x.id))]
}

export default function ArticlesPage() {
  const local = useArticles()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const q = query.trim()
  const remote = useServerSearch(q)

  const setQuery = (value: string) =>
    setParams(value ? { q: value } : {}, { replace: true })

  // The server runs its own search; local articles are filtered here.
  const articles = mergeById(local, q ? [] : remote.articles)
  const results = mergeById(searchArticles(local, q), remote.articles)
  const groups = categoriesOf(articles)
    .sort((a, b) => a.localeCompare(b))
    .map((c) => ({ category: c, items: articles.filter((a) => a.category.trim() === c) }))

  const firstLoad = remote.loading && articles.length === 0 && !q

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-ink pb-6">
        <div>
          <h1 className="text-5xl font-extrabold tracking-[-0.03em]">Articles</h1>
          <p className="mt-2 text-muted">Guides, fixes and answers from the IT team.</p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter articles"
          aria-label="Filter articles"
          className="w-full border-b-2 border-rule bg-transparent py-2 text-lg placeholder:text-muted focus:border-pen focus:bg-canary/50 focus:outline-none sm:w-72"
        />
      </div>

      {remote.error && !remote.loading && (
        <p role="status" className="mt-6 rounded-md border border-dashed border-ink/40 bg-canary/60 px-4 py-3 text-[0.95rem]">
          <span className="font-bold">The article library is offline.</span>{' '}
          <span className="text-ink/80">Showing articles published on this device only.</span>
        </p>
      )}

      {firstLoad ? (
        <p role="status" className="py-14 text-lg text-muted">Loading articles…</p>
      ) : q ? (
        <section aria-live="polite" aria-busy={remote.loading} className="pt-8">
          <h2 className="text-xl font-bold">
            {results.length} {results.length === 1 ? 'answer' : 'answers'} for “{q}”
            {remote.loading && <span className="ml-3 text-base font-normal text-muted">Searching…</span>}
          </h2>
          {results.length > 0 ? (
            <ul className="mt-2">{results.map((a) => <ArticleRow key={a.id} article={a} />)}</ul>
          ) : (
            !remote.loading && (
              <p className="mt-2 text-muted">
                Try a shorter phrase, or{' '}
                <button type="button" onClick={() => setQuery('')} className="font-bold text-pen underline decoration-2 underline-offset-4">
                  clear the filter
                </button>
                .
              </p>
            )
          )}
        </section>
      ) : articles.length === 0 ? (
        <div className="py-14">
          <p className="text-lg font-bold">No articles yet.</p>
          <p className="mt-1 text-muted">Published guides will be listed here.</p>
        </div>
      ) : (
        groups.map(({ category, items }) => (
          <section key={category} className="grid gap-x-16 border-b border-rule py-8 last:border-b-0 md:grid-cols-[220px_1fr]">
            <h2 className="pt-5 text-xl font-bold">
              {category} <span className="font-normal text-muted">{items.length}</span>
            </h2>
            <ul>{items.map((a) => <ArticleRow key={a.id} article={a} showCategory={false} />)}</ul>
          </section>
        ))
      )}
    </main>
  )
}
