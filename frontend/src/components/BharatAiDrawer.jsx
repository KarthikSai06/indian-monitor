import { useEffect, useRef, useState } from 'react'
import { Button } from './ui/button'
import { GlassInput } from './liquid-glass/glass-input'
import { Badge } from './ui/badge'

const STARTERS = [
  'Brief me on today’s top Indian national stories',
  'What are the major India tech & ISRO updates right now?',
  'Summarize market mood, INR & global indices',
  'Which exams or policy updates matter today?',
]

export default function BharatAiDrawer() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Namaste — I am Bharat AI. Ask me to brief headlines, compare policy updates, or explain markets & exam timelines.',
    },
  ])
  const scrollRef = useRef(null)
  const sendRef = useRef(null)

  const hasKey = !!(localStorage.getItem('ai_key') || localStorage.getItem('gemini_key'))
  const provider = localStorage.getItem('ai_provider') || 'gemini'
  const model = localStorage.getItem('ai_model') || ''

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, open])

  useEffect(() => {
    const onAskAi = (e) => {
      const prompt = String(e.detail?.prompt || '').trim()
      setOpen(true)
      if (!prompt) return
      const keyNow = localStorage.getItem('ai_key') || localStorage.getItem('gemini_key')
      if (keyNow && sendRef.current) {
        setTimeout(() => sendRef.current?.(prompt), 60)
      } else {
        setInput(prompt)
      }
    }
    window.addEventListener('bm-ask-ai', onAskAi)
    return () => window.removeEventListener('bm-ask-ai', onAskAi)
  }, [])

  async function sendMessage(textToSend) {
    const promptText = (textToSend ?? input).trim()
    if (!promptText || streaming) return

    const key = localStorage.getItem('ai_key') || localStorage.getItem('gemini_key') || ''
    if (!key) {
      window.dispatchEvent(new CustomEvent('bm-open-settings'))
      return
    }

    const userMsg = { role: 'user', content: promptText }
    const nextHistory = [...messages, userMsg]
    setMessages([...nextHistory, { role: 'assistant', content: '' }])
    setInput('')
    setStreaming(true)

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-AI-Key': key,
          'X-AI-Provider': provider,
          'X-AI-Model': model,
          'X-Gemini-Key': key,
        },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.content)
            .slice(-10)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || `HTTP ${res.status}`)
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let acc = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data:')) continue
          const payload = line.slice(5).trim()
          if (!payload || payload === '[DONE]') continue
          try {
            const parsed = JSON.parse(payload)
            if (parsed.error) throw new Error(parsed.error)
            if (parsed.token) {
              acc += parsed.token
              setMessages((prev) => {
                const copy = [...prev]
                copy[copy.length - 1] = { role: 'assistant', content: acc }
                return copy
              })
            }
          } catch (innerErr) {
            if (innerErr.message && !innerErr.message.includes('JSON')) throw innerErr
          }
        }
      }

      if (!acc) {
        setMessages((prev) => {
          const copy = [...prev]
          copy[copy.length - 1] = { role: 'assistant', content: 'No response generated.' }
          return copy
        })
      }
    } catch (err) {
      setMessages((prev) => {
        const copy = [...prev]
        copy[copy.length - 1] = {
          role: 'assistant',
          content: `Could not reach AI provider (${err.message}). Check your key or model in AI Settings.`,
        }
        return copy
      })
    } finally {
      setStreaming(false)
    }
  }

  sendRef.current = sendMessage

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Bharat AI assistant"
          className="fixed right-5 bottom-5 z-50 inline-flex h-11 items-center gap-2 rounded-full border border-border-strong bg-surface/90 px-4 text-body-sm font-medium text-foreground shadow-lg backdrop-blur-xl transition-transform hover:scale-[1.02]"
        >
          <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
          <span className="hidden sm:inline">Bharat AI</span>
          <span className="sm:hidden" aria-hidden="true">AI</span>
        </button>
      )}

      {open && (
        <aside
          aria-label="Bharat AI assistant"
          className="fixed right-4 bottom-4 z-50 flex h-[min(560px,calc(100dvh-5rem))] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-border-strong bg-surface/92 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="font-display text-body font-medium text-foreground">Bharat AI</span>
              <Badge variant="outline" size="sm">
                {provider}
              </Badge>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('bm-open-settings'))}
                className="rounded-lg px-2 py-1 font-mono text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Settings
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Bharat AI"
                className="rounded-lg px-2 py-1 font-mono text-caption text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                ✕
              </button>
            </div>
          </div>

          {!hasKey ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <p className="font-display text-lg font-medium text-foreground">Connect AI Provider</p>
              <p className="mt-2 max-w-[30ch] text-body-sm text-muted-foreground">
                Add a free Gemini, Groq, or OpenRouter API key in Settings to stream live Q&amp;A and news briefings here.
              </p>
              <Button
                className="mt-4"
                size="sm"
                onClick={() => window.dispatchEvent(new CustomEvent('bm-open-settings'))}
              >
                Configure API Key
              </Button>
            </div>
          ) : (
            <>
              <div ref={scrollRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
                {messages.length <= 1 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {STARTERS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => sendMessage(s)}
                        className="rounded-xl border border-border bg-background/70 px-3 py-1.5 text-left text-caption text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                ) : null}

                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-body-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'ml-auto bg-foreground text-background'
                        : 'mr-auto border border-border bg-background/80 text-foreground'
                    }`}
                  >
                    {m.content || (streaming && i === messages.length - 1 ? 'Thinking…' : '')}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendMessage()
                }}
                className="flex items-center gap-2 border-t border-border p-3"
              >
                <div className="min-w-0 flex-1">
                  <GlassInput
                    material="tinted"
                    className="w-full bg-background/90"
                    placeholder="Ask about Indian news, economy, exams…"
                    value={input}
                    onValueChange={setInput}
                    clearable={false}
                  />
                </div>
                <Button type="submit" size="sm" disabled={streaming || !input.trim()}>
                  {streaming ? '…' : 'Send'}
                </Button>
              </form>
            </>
          )}
        </aside>
      )}
    </>
  )
}
