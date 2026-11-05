import { useSearchParams } from 'react-router-dom'
import ArticleRow from '../components/ArticleRow'
import { useArticles } from '../data/articles'
import { categoriesOf, searchArticles } from '../data/search'

export default function ArticlesPage() {
  const articles = useArticles()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const q = query.trim()

  const setQuery = (value: string) =>
    setParams(value ? { q: value } : {}, { replace: true })

  const results = searchArticles(articles, q)
  const groups = categoriesOf(articles)
    .sort((a, b) => a.localeCompare(b))
    .map((c) => ({ category: c, items: articles.filter((a) => a.category.trim() === c) }))

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-ink pb-6">
        <div>
          <h1 className="text-5xl font-extrabold tracking-[-0.03em]">Articles</h1>
          <p className="mt-2 text-muted">Guides, fixes and answers from the IT team.</p>
        </div>
        {articles.length > 0 && (
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter articles"
            aria-label="Filter articles"
            className="w-full border-b-2 border-rule bg-transparent py-2 text-lg placeholder:text-muted focus:border-pen focus:bg-canary/50 focus:outline-none sm:w-72"
          />
        )}
      </div>

      {articles.length === 0 ? (
        <div className="py-14">
          <p className="text-lg font-bold">No articles yet.</p>
          <p className="mt-1 text-muted">Published guides will be listed here.</p>
        </div>
      ) : q ? (
        <section aria-live="polite" className="pt-8">
          <h2 className="text-xl font-bold">
            {results.length} {results.length === 1 ? 'answer' : 'answers'} for “{q}”
          </h2>
          {results.length > 0 ? (
            <ul className="mt-2">{results.map((a) => <ArticleRow key={a.id} article={a} />)}</ul>
          ) : (
            <p className="mt-2 text-muted">
              Try a shorter phrase, or{' '}
              <button type="button" onClick={() => setQuery('')} className="font-bold text-pen underline decoration-2 underline-offset-4">
                clear the filter
              </button>
              .
            </p>
          )}
        </section>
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
