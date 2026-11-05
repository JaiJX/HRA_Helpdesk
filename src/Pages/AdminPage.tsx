import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { addArticle, deleteArticle, useArticles } from '../data/articles'
import { inlineText, mdToJson } from '../Utlis/jsonconverter'

const inputClass =
  'mt-1 w-full rounded-md border border-rule bg-sheet px-3 py-2 text-sm focus:border-pen focus:outline-none focus:ring-1 focus:ring-pen'

const emptyDraft = { title: '', category: '', summary: '', body: '' }
type Draft = typeof emptyDraft

// Title comes from a leading "# Heading" (removed from the body), else the file name;
// summary is the first paragraph.
function draftFromMarkdown(fileName: string, md: string): Omit<Draft, 'category'> {
  const blocks = mdToJson(md)
  const first = blocks[0]
  let title = fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
  let body = md.trim()
  if (first?.type === 'heading' && first.depth === 1) {
    title = inlineText(first.children)
    body = body.replace(/^#\s+.*(\r?\n)*/, '')
  }
  const para = blocks.find((b) => b.type === 'paragraph')
  let summary = para ? inlineText(para.children) : ''
  if (summary.length > 160) summary = summary.slice(0, 157).trimEnd() + '…'
  return { title, summary, body }
}

export default function AdminPage() {
  const articles = useArticles()
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [fileName, setFileName] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const set = (field: keyof Draft) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDraft((d) => ({ ...d, [field]: e.target.value }))

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setFileError(null)
    if (!/\.(md|markdown|txt)$/i.test(file.name)) {
      setFileError('Upload a .md, .markdown or .txt file.')
      return
    }
    if (file.size > 1_000_000) {
      setFileError('File is larger than 1 MB.')
      return
    }
    const parsed = draftFromMarkdown(file.name, await file.text())
    setDraft((d) => ({ ...d, ...parsed }))
    setFileName(file.name)
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    addArticle({
      title: draft.title.trim(),
      category: draft.category.trim(),
      summary: draft.summary.trim(),
      body: draft.body.trim(),
    })
    setDraft(emptyDraft)
    setFileName(null)
  }

  const q = query.trim().toLowerCase()
  const visible = q
    ? articles.filter((a) => `${a.title} ${a.category} ${a.summary}`.toLowerCase().includes(q))
    : articles

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <h1 className="text-5xl font-extrabold tracking-[-0.03em]">Admin</h1>
      <p className="mt-3 text-sm text-muted">Upload, publish and remove help articles.</p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <form onSubmit={onSubmit} className="rounded-md border border-rule bg-sheet p-6">
          <h2 className="text-lg font-bold">New article</h2>

          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-rule px-4 py-6 text-center transition hover:border-pen hover:bg-canary/40">
            <span className="text-sm font-semibold">{fileName ?? 'Upload a Markdown file'}</span>
            <span className="mt-1 text-xs text-muted">
              {fileName ? 'Review the fields below, then publish' : '.md, .markdown or .txt — fills in the form below'}
            </span>
            <input type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" onChange={onFile} className="sr-only" />
          </label>
          {fileError && <p className="mt-2 text-xs font-bold text-pen">{fileError}</p>}

          <label className="mt-4 block text-sm font-medium">
            Title
            <input value={draft.title} onChange={set('title')} required className={inputClass} />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Category
            <input value={draft.category} onChange={set('category')} required className={inputClass} />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Summary
            <input value={draft.summary} onChange={set('summary')} required className={inputClass} />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Body <span className="font-normal text-muted">(Markdown)</span>
            <textarea value={draft.body} onChange={set('body')} required rows={10} className={`${inputClass} font-mono`} />
          </label>
          <div className="mt-6 flex items-center gap-3">
            <button type="submit" className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-paper transition-colors hover:bg-pen">
              Publish
            </button>
            {(fileName || draft.title || draft.body) && (
              <button
                type="button"
                onClick={() => { setDraft(emptyDraft); setFileName(null) }}
                className="text-sm font-semibold text-muted hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        <section>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold">All articles ({articles.length})</h2>
            {articles.length > 0 && (
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter…"
                aria-label="Filter articles"
                className="w-40 rounded-md border border-rule px-3 py-1.5 text-sm focus:border-pen focus:outline-none focus:ring-1 focus:ring-pen"
              />
            )}
          </div>
          {visible.length === 0 ? (
            <p className="mt-4 rounded-md border border-dashed border-rule bg-sheet px-6 py-10 text-center text-sm text-muted">
              {articles.length === 0 ? 'No articles yet.' : 'No articles match that filter.'}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-rule rounded-md border border-rule bg-sheet">
              {visible.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <Link to={`/articles/${a.slug}`} className="block truncate text-sm font-semibold hover:underline">
                      {a.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">
                      <span className="text-ink">{a.category}</span>
                      {', '}
                      {new Date(a.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => confirm(`Delete "${a.title}"?`) && deleteArticle(a.id)}
                    className="shrink-0 text-xs font-bold text-pen hover:underline"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
