import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Markdown from '../components/Markdown'
import { useArticles, type Article } from '../data/articles'
import { formatDate } from '../data/format'
import { getArticle, toArticle } from '../Utlis/api'

/** Look the article up on the API server (by slug, or by id for rows without one) when it isn't a local article. */
function useServerArticle(id: string | undefined, enabled: boolean) {
  const [state, setState] = useState<{ id?: string; article: Article | null; done: boolean }>({ article: null, done: false })

  useEffect(() => {
    if (!enabled || !id) return
    const controller = new AbortController()
    getArticle(id, controller.signal)
      .then((s) => setState({ id, article: s ? toArticle(s) : null, done: true }))
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setState({ id, article: null, done: true })
      })
    return () => controller.abort()
  }, [id, enabled])

  const current = state.id === id
  return { article: current ? state.article : null, loading: enabled && !(current && state.done) }
}

export default function ArticlePage() {
  const { slug } = useParams()
  const local = useArticles().find((a) => a.slug === slug)
  const remote = useServerArticle(slug, !local)
  const article = local ?? remote.article

  if (!article && remote.loading) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pt-16">
        <p className="text-lg text-muted" role="status">Loading article…</p>
      </main>
    )
  }

  if (!article) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pt-16">
        <h1 className="text-4xl font-extrabold tracking-[-0.03em]">This article isn't here</h1>
        <p className="mt-3 text-lg text-muted">It may have been renamed or removed. Search the articles to find the current version.</p>
        <Link to="/articles" className="mt-6 inline-block font-bold text-pen underline decoration-2 underline-offset-4">
          Browse all articles
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pt-12">
      <nav aria-label="Breadcrumb" className="text-[0.95rem] text-muted">
        <Link to="/articles" className="hover:text-pen hover:underline">Articles</Link>
        <span aria-hidden="true" className="px-2">/</span>
        <Link to={`/articles?q=${encodeURIComponent(article.category)}`} className="hover:text-pen hover:underline">
          {article.category}
        </Link>
      </nav>

      <header className="mt-5 border-b-2 border-ink pb-6">
        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">{article.title}</h1>
        {article.summary && <p className="mt-4 max-w-[60ch] text-xl leading-relaxed text-muted">{article.summary}</p>}
        <p className="mt-4 text-sm text-muted">
          Updated <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
        </p>
      </header>

      <article className="max-w-[68ch] pt-2 text-[1.0625rem] leading-[1.7] text-ink">
        <Markdown source={article.body} />
      </article>

      <aside className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-b-lg border-t-2 border-dashed border-ink/40 bg-pink px-6 py-5">
        <p className="font-bold">Didn't solve it?</p>
        <a href="/#support" className="rounded-full bg-ink px-5 py-2 font-bold text-paper transition-colors hover:bg-pen">
          Open a ticket
        </a>
      </aside>
    </main>
  )
}
