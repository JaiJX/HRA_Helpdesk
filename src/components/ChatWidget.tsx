import { useEffect, useId, useRef, useState } from 'react'
import { sendChat, type ChatMessage } from '../Utlis/api'
import Markdown from './Markdown'
import assistantFace from '../assets/my-notion-face-transparent.png'

const GREETING: ChatMessage = {
  role: 'assistant',
  content: "Hi! I'm the helpdesk assistant. Ask me about passwords, Wi-Fi, email, printers or anything else IT.",
}

/** A floating "Ask the assistant" button that opens a chat panel backed by POST /chat. */
export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const panelId = useId()

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  async function submit() {
    const text = draft.trim()
    if (!text || busy) return
    const next = [...messages, { role: 'user' as const, content: text }]
    setMessages(next)
    setDraft('')
    setError(null)
    setBusy(true)
    try {
      // The greeting is local only; the server drops leading assistant turns anyway.
      const reply = await sendChat(next.filter((m) => m !== GREETING))
      setMessages((m) => [...m, { role: 'assistant', content: reply || "Sorry, I don't have an answer for that." }])
    } catch {
      setError("The assistant couldn't be reached. Try again, or open a ticket below.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          id={panelId}
          aria-label="Helpdesk assistant"
          className="flex h-[min(560px,calc(100dvh-6rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border-2 border-ink bg-sheet shadow-[6px_6px_0_var(--color-ink)]"
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        >
          <header className="flex items-center justify-between border-b-2 border-ink bg-canary px-4 py-3">
            <h2 className="font-extrabold tracking-tight">Helpdesk assistant</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full px-2 text-xl leading-none hover:text-pen"
            >
              ×
            </button>
          </header>

          <div ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <p key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-pen px-3.5 py-2 text-[0.95rem] text-paper">
                  {m.content}
                </p>
              ) : (
                <div key={i} className="max-w-[90%] rounded-2xl rounded-bl-sm bg-paper px-3.5 py-2 text-[0.95rem] leading-relaxed">
                  <Markdown source={m.content} />
                </div>
              ),
            )}
            {busy && <p className="w-fit rounded-2xl bg-paper px-3.5 py-2 text-muted">Thinking…</p>}
            {error && <p role="alert" className="rounded-lg bg-pink px-3.5 py-2 text-[0.9rem]">{error}</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              void submit()
            }}
            className="flex items-end gap-2 border-t border-rule p-3"
          >
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  void submit()
                }
              }}
              rows={1}
              maxLength={4000}
              placeholder="Ask a question…"
              aria-label="Message"
              className="max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-rule bg-paper px-3 py-2 text-[0.95rem] focus:border-pen focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="h-10 shrink-0 rounded-full bg-ink px-4 font-bold text-paper transition-colors hover:bg-pen disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close the assistant' : 'Ask the assistant'}
        title={open ? 'Close the assistant' : 'Ask the assistant'}
        className="size-16 overflow-hidden rounded-full border-2 border-b-ink bg-red-500 shadow-[4px_4px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 sm:size-[72px]"
      >
        {/* White backing keeps the black line art visible in dark mode; the scale trims the image's empty margin. */}
        <img src={assistantFace} alt="" className="size-full scale-[1.35] object-cover" />
      </button>
    </div>
  )
}
