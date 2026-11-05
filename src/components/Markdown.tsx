import { createElement } from 'react'
import { mdToJson, type Block, type Inline } from '../Utlis/jsonconverter'

// Block uploaded markdown from injecting javascript: / data: URLs.
const safeUrl = (url: string) => (/^(https?:|mailto:|\/|#|\.)/i.test(url) ? url : undefined)

function Inlines({ nodes }: { nodes: Inline[] }) {
  return nodes.map((n, i) => {
    switch (n.type) {
      case 'text':
        return n.value
      case 'code':
        return <code key={i} className="key">{n.value}</code>
      case 'strong':
        return <strong key={i}><Inlines nodes={n.children} /></strong>
      case 'em':
        return <em key={i}><Inlines nodes={n.children} /></em>
      case 'link':
        return (
          <a key={i} href={safeUrl(n.href)} className="font-bold text-pen underline decoration-pen/40 decoration-2 underline-offset-4 hover:decoration-pen">
            <Inlines nodes={n.children} />
          </a>
        )
      case 'image':
        return <img key={i} src={safeUrl(n.src)} alt={n.alt} className="my-6 max-w-full rounded-md border border-rule" />
    }
  })
}

const headingClass: Record<number, string> = {
  1: 'mt-12 text-3xl font-extrabold leading-tight tracking-[-0.02em]',
  2: 'mt-12 text-2xl font-extrabold leading-tight tracking-[-0.02em]',
  3: 'mt-9 text-xl font-bold',
  4: 'mt-7 text-lg font-bold',
  5: 'mt-6 font-bold',
  6: 'mt-6 font-bold text-muted',
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    switch (b.type) {
      case 'heading':
        return createElement(`h${b.depth}`, { key: i, className: headingClass[b.depth] }, <Inlines nodes={b.children} />)
      case 'paragraph':
        return <p key={i} className="mt-5"><Inlines nodes={b.children} /></p>
      case 'code':
        return (
          <pre key={i} className="mt-5 overflow-x-auto rounded-md border border-rule bg-sheet p-4 font-mono text-[0.9rem] leading-relaxed text-ink">
            <code>{b.value}</code>
          </pre>
        )
      case 'hr':
        return <hr key={i} className="my-10 border-rule" />
      case 'list': {
        const Tag = b.ordered ? 'ol' : 'ul'
        return (
          <Tag key={i} className={`mt-5 space-y-2 pl-6 marker:text-muted ${b.ordered ? 'list-decimal marker:font-bold' : 'list-disc'}`}>
            {b.items.map((item, j) => <li key={j}><Inlines nodes={item} /></li>)}
          </Tag>
        )
      }
      case 'blockquote':
        return (
          <blockquote key={i} className="mt-6 rounded-r-md border-l-4 border-ink bg-canary/60 px-5 py-1 pb-4">
            <Blocks blocks={b.children} />
          </blockquote>
        )
    }
  })
}

export default function Markdown({ source }: { source: string }) {
  return <Blocks blocks={mdToJson(source)} />
}
