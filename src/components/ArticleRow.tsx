import { Link } from 'react-router-dom'
import type { Article } from '../data/articles'
import { formatDate } from '../data/format'

/** One line of an article list: title and summary, category and date set to the right. */
export default function ArticleRow({ article, showCategory = true }: { article: Article; showCategory?: boolean }) {
  return (
    <li className="border-b border-rule last:border-b-0">
      <Link
        to={`/articles/${article.slug}`}
        className="group grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline"
      >
        <span className="text-lg font-bold leading-snug text-ink decoration-pen decoration-2 underline-offset-4 group-hover:text-pen group-hover:underline">
          {article.title}
        </span>
        <span className="text-sm text-muted sm:row-span-2 sm:text-right">
          {showCategory && <span className="text-ink">{article.category}</span>}
          {showCategory && <br className="hidden sm:block" />}
          {showCategory && <span className="sm:hidden">, </span>}
          <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
        </span>
        {article.summary && <span className="max-w-[60ch] text-[0.95rem] leading-relaxed text-muted">{article.summary}</span>}
      </Link>
    </li>
  )
}
