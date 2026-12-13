import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import useStore from '../store/useStore'
import { useNarration } from '../site/narration'

function ReadingRoom({ article, translated, onDismiss }) {
  const ref = useRef(null)
  const [scale, setScale] = useState(1)
  const { language, isBookmarked, toggleBookmark } = useStore()
  const saved = isBookmarked(article.id || article.link || article.title)
  const title = translated?.title || article.title
  const body = translated?.body || article.content || article.description || article.summary || ''
  const excerpt = String(body).replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').trim()
  const { playing, play, error, available } = useNarration()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return createPortal(
    <dialog ref={ref} className="reading-room" aria-labelledby="reader-headline"
      onCancel={onDismiss} onClose={onDismiss} onClick={event => { if (event.target === ref.current) onDismiss() }}>
      <article>
        <header>
          <span className="edition-label">Focus</span>
          <button aria-label="Smaller text" disabled={scale <= .85} onClick={() => setScale(s => Math.max(s - .15, .85))}>A−</button>
          <button aria-label="Larger text" disabled={scale >= 1.4} onClick={() => setScale(s => Math.min(s + .15, 1.4))}>A+</button>
          <button aria-label="Close focus mode" className="reader-close" onClick={onDismiss}>×</button>
        </header>
        <div className="reader-text" style={{ '--reading-size': scale }}>
          <p className="reader-byline">{[article.source, article.category, article.state].filter(Boolean).join(' · ')}</p>
          <h2 id="reader-headline">{title}</h2>
          {article.thumbnail && <img src={article.thumbnail} alt="" onError={e => { e.target.hidden = true }} />}
          {excerpt && excerpt !== title && <p>{excerpt}</p>}
          <div className="reader-tools">
            {available && <button onClick={() => play(title + '. ' + excerpt, translated ? language : 'en-IN')}>{playing ? 'Stop' : 'Listen'}</button>}
            <button aria-pressed={saved} onClick={() => toggleBookmark(article)}>{saved ? 'Saved ★' : 'Save ☆'}</button>
            {/^https?:\/\//i.test(article.link) && <a href={article.link} target="_blank" rel="noopener noreferrer">Read full story ↗</a>}
          </div>
          {error && <p role="status">{error}</p>}
        </div>
      </article>
    </dialog>, document.body
  )
}

export default function StoryFocus({ article, translated, compact = false }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="focus-launch" title="Focus mode" aria-label={'Focus mode for ' + article.title}
        aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" aria-hidden="true">
          <path d="M2 7V3h4m8 0h4v4m0 6v4h-4m-8 0H2v-4M6 8h8m-8 4h6" />
        </svg>
        {!compact && 'Focus'}
      </button>
      {open && <ReadingRoom article={article} translated={translated} onDismiss={() => setOpen(false)} />}
    </>
  )
}
