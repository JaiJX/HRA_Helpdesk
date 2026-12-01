import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ArticleRow from '../components/ArticleRow'
import ChatWidget from '../components/ChatWidget'
import { useArticles } from '../data/articles'
import { categoriesOf, searchArticles } from '../data/search'

export default function HomePage() {
  const articles = useArticles()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const headingId = useId()

  const q = query.trim()
  const results = q ? searchArticles(articles, q) : articles.slice(0, 5)
  const hints = categoriesOf(articles).slice(0, 5)

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6">
      <section className="pb-14 pt-16 sm:pt-24">
        <h1 id={headingId} className="text-[clamp(2.5rem,7vw,5.25rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">
          I need help with
        </h1>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            if (results.length === 1 && q) navigate(`/articles/${results[0].slug}`)
            else navigate(q ? `/articles?q=${encodeURIComponent(q)}` : '/articles')
          }}
          className="group relative mt-2"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-labelledby={headingId}
            aria-controls="home-results"
            placeholder="my password"
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent pb-2 text-[clamp(2.5rem,7vw,5.25rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-pen caret-pen placeholder:text-muted/40 focus:bg-canary/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[5px] origin-left animate-draw rounded-full bg-pen" />
          <button type="submit" className="sr-only">Search</button>
        </form>

        {hints.length > 0 && (
          <div className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-2 text-[0.95rem] text-muted">
            <span>Try</span>
            {hints.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setQuery(h)}
                className="rounded-full border border-rule px-3 py-0.5 text-ink transition-colors hover:border-pen hover:text-pen aria-pressed:border-pen aria-pressed:bg-canary"
                aria-pressed={q.toLowerCase() === h.toLowerCase()}
              >
                {h}
              </button>
            ))}
          </div>
        )}
      </section>

      <section id="home-results" aria-live="polite" className="grid gap-x-16 gap-y-6 border-t-2 border-ink pt-8 md:grid-cols-[220px_1fr]">
        <div>
          <h2 className="text-xl font-bold">
            {q ? `${results.length} ${results.length === 1 ? 'answer' : 'answers'}` : 'Popular articles'}
          </h2>
          <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">
            {q ? <>Matching “{q}”.</> : 'The answers people look for most.'}
          </p>
          <Link to="/articles" className="mt-3 inline-block text-[0.95rem] font-bold text-pen underline decoration-2 underline-offset-4 hover:text-pen-dark">
            Browse all articles
          </Link>
        </div>

        {results.length > 0 ? (
          <ul>
            {results.slice(0, 8).map((a) => <ArticleRow key={a.id} article={a} />)}
          </ul>
        ) : (
          <div className="py-5 text-[0.95rem] leading-relaxed">
            {q ? (
              <>
                <p className="text-lg font-bold">Nothing matches “{q}”.</p>
                <p className="mt-1 text-muted">Try a shorter phrase, or open a ticket below and the team will answer by email.</p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold">No articles yet.</p>
                <p className="mt-1 text-muted">Published guides show up here. Until then, open a ticket below.</p>
              </>
            )}
          </div>
        )}
      </section>

      <section
        id="support"
        className="mt-20 scroll-mt-8 rounded-b-lg border-t-2 border-dashed border-ink/40 bg-pink px-7 py-8 sm:flex sm:items-center sm:justify-between sm:gap-10 sm:px-10"
      >
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Still stuck?</h2>
          <p className="mt-2 max-w-[52ch] leading-relaxed text-ink/80">
            Open a ticket with the IT team. Tell us what you tried and we'll reply by email.
          </p>
        </div>
        <a
          href="#"
          className="mt-6 inline-block shrink-0 rounded-full bg-ink px-6 py-3 font-bold text-paper transition-colors hover:bg-pen sm:mt-0"
        >
          Open a ticket
        </a>
      </section>

      <ChatWidget />
    </main>
  )
}
