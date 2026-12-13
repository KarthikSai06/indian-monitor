import StoryFocus from '../StoryFocus'
import { memo, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from './badge'
import { Button } from './button'
import { summarizeArticle, translateText } from '../../lib/api'
import { getCached, hasCached, setCached } from '../../lib/translationCache'
import useStore from '../../store/useStore'

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const parsed = new Date(dateStr)
  const time = parsed.getTime()
  if (Number.isNaN(time)) return ''
  const diff = Date.now() - time
  const mins = Math.max(0, Math.floor(diff / 60000))
  if (mins < 2) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function useArticleTranslation(article, suffix = '') {
  const { language } = useStore()
  const cacheKey = (article.id || article.link || article.title?.slice(0, 40) || '') + suffix
  const cached =
    language !== 'en' && cacheKey && hasCached(language, cacheKey)
      ? getCached(language, cacheKey)
      : null
  const [fetched, setFetched] = useState({ key: '', lang: '', data: null })
  const [loadingKey, setLoadingKey] = useState('')

  const needsFetch = language !== 'en' && !cached && !!cacheKey
  const title = article.title || ''
  const bodyText = article.summary || article.description || ''

  useEffect(() => {
    if (!needsFetch) return
    let cancelled = false
    const token = `${language}:${cacheKey}`
    Promise.resolve().then(() => {
      if (!cancelled) setLoadingKey(token)
    })
    translateText(`${title}\n\n${bodyText}`, language)
      .then(({ translated: tx }) => {
        if (cancelled) return
        const [txTitle, ...txBody] = tx.split('\n\n')
        const result = { title: txTitle.trim(), body: txBody.join('\n\n').trim() }
        setCached(language, cacheKey, result)
        setFetched({ key: cacheKey, lang: language, data: result })
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingKey('')
      })
    return () => {
      cancelled = true
    }
  }, [needsFetch, language, cacheKey, title, bodyText])

  const translated =
    language === 'en'
      ? null
      : cached || (fetched.key === cacheKey && fetched.lang === language ? fetched.data : null)
  const isTranslating = needsFetch && loadingKey === `${language}:${cacheKey}`

  return { language, translated, isTranslating }
}

function useSummaryAction(article) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [bullets, setBullets] = useState(null)
  const [errMsg, setErrMsg] = useState('')

  const trigger = async () => {
    if (bullets) {
      setOpen((v) => !v)
      return
    }
    const key = localStorage.getItem('ai_key') || localStorage.getItem('gemini_key')
    if (!key) {
      window.dispatchEvent(new CustomEvent('bm-open-settings'))
      return
    }
    setOpen(true)
    setLoading(true)
    setErrMsg('')
    try {
      const data = await summarizeArticle(article)
      setBullets(data?.bullets || [])
    } catch (err) {
      setErrMsg(err?.response?.data?.error || 'Could not summarize with current AI key.')
    } finally {
      setLoading(false)
    }
  }

  return { open, loading, bullets, errMsg, trigger }
}

function CompactCard({ article }) {
  const { t } = useTranslation()
  const { language, translated, isTranslating } = useArticleTranslation(article)
  const { toggleBookmark, isBookmarked } = useStore()
  const sum = useSummaryAction(article)

  const displayTitle = translated?.title || article.title
  const pub = timeAgo(article.pubDate || article.publishedAt)
  const saved = isBookmarked(article.id || article.link || article.title)

  return (
    <article
      className={`border-b border-border px-4 py-3.5 transition-colors hover:bg-accent/55 ${
        isTranslating ? 'opacity-65' : ''
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-stage">
          {article.thumbnail ? (
            <img
              src={article.thumbnail}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center font-mono text-micro uppercase text-muted-foreground">
              {(article.category || 'IN').slice(0, 3)}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            {article.category ? (
              <Badge variant="outline" size="sm">
                {article.category}
              </Badge>
            ) : null}
            {article.importance >= 4 ? (
              <Badge variant="removed" size="sm">
                Priority
              </Badge>
            ) : null}
            {article.corroborationCount >= 2 ? (
              <Badge variant="improved" size="sm">
                {article.corroborationCount} sources
              </Badge>
            ) : null}
            {article.state && article.state !== 'India' ? (
              <Badge variant="outline" size="sm">
                {article.state}
              </Badge>
            ) : null}
            {translated && language !== 'en' ? (
              <Badge variant="new" size="sm">
                {t('common.translated', 'Translated')}
              </Badge>
            ) : null}
            <span className="ml-auto truncate font-mono text-micro text-muted-foreground tabular-nums">
              {article.source}
              {pub ? ` · ${pub}` : ''}
            </span>
          </div>

          <h3 className="line-clamp-2 text-body-sm font-medium leading-snug text-foreground">
            {isTranslating ? 'Translating…' : displayTitle}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <StoryFocus article={article} translated={translated} />
            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-micro font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {t('common.readMore', 'Read story')} →
            </a>
            <button
              type="button"
              onClick={sum.trigger}
              className="font-mono text-[10px] text-muted-foreground hover:text-foreground"
            >
              {sum.loading ? 'Summarizing…' : sum.open && sum.bullets ? 'Hide brief' : 'AI Brief'}
            </button>
            <button
              type="button"
              onClick={() => toggleBookmark(article)}
              className="font-mono text-[10px] text-muted-foreground hover:text-foreground"
            >
              {saved ? 'Saved ★' : 'Save ☆'}
            </button>
          </div>
        </div>
      </div>

      {sum.open ? (
        <div className="mt-3 rounded-xl border border-border bg-background/75 p-3">
          {sum.loading ? (
            <div className="font-mono text-[11px] text-muted-foreground">Generating 3-point AI summary…</div>
          ) : sum.errMsg ? (
            <div className="font-mono text-[11px] text-red-600 dark:text-red-400">{sum.errMsg}</div>
          ) : (
            <ul className="space-y-1 text-caption leading-relaxed text-muted-foreground">
              {(sum.bullets || []).map((b, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-foreground">•</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </article>
  )
}

function FeaturedCard({ article }) {
  const { t } = useTranslation()
  const { language, translated, isTranslating } = useArticleTranslation(article, '_featured')
  const { toggleBookmark, isBookmarked } = useStore()
  const sum = useSummaryAction(article)
  const pub = timeAgo(article.pubDate || article.publishedAt)
  const summaryText = translated?.body || article.summary || article.description
  const saved = isBookmarked(article.id || article.link || article.title)

  return (
    <article
      className={`overflow-hidden rounded-[22px] border border-border bg-surface transition-colors ${
        isTranslating ? 'opacity-70' : ''
      }`}
    >
      <div
        className={
          article.thumbnail
            ? 'grid grid-cols-1 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)]'
            : 'grid grid-cols-1'
        }
      >
        {article.thumbnail ? (
          <div className="aspect-[16/10] bg-stage md:aspect-auto md:h-full">
            <img
              src={article.thumbnail}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          </div>
        ) : null}

        <div className="flex min-w-0 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="solid" size="sm">
                Lead Story
              </Badge>
              {article.category ? (
                <Badge variant="outline" size="sm">
                  {article.category}
                </Badge>
              ) : null}
              {article.corroborationCount >= 2 ? (
                <Badge variant="improved" size="sm">
                  {article.corroborationCount} sources
                </Badge>
              ) : null}
              {translated && language !== 'en' ? (
                <Badge variant="new" size="sm">
                  {t('common.translated', 'Translated')}
                </Badge>
              ) : null}
            </div>

            <h2 className="font-display text-[clamp(1.25rem,1.1rem+0.7vw,1.625rem)] leading-[1.15] tracking-[-0.02em] text-foreground">
              {isTranslating ? 'Translating…' : translated?.title || article.title}
            </h2>

            {summaryText ? (
              <p className="mt-2.5 line-clamp-3 text-body-sm leading-relaxed text-muted-foreground">
                {summaryText}
              </p>
            ) : null}

            {sum.open ? (
              <div className="mt-3 rounded-xl border border-border bg-background/75 p-3">
                {sum.loading ? (
                  <div className="font-mono text-[11px] text-muted-foreground">Generating 3-point AI summary…</div>
                ) : sum.errMsg ? (
                  <div className="font-mono text-[11px] text-red-600 dark:text-red-400">{sum.errMsg}</div>
                ) : (
                  <ul className="space-y-1 text-caption leading-relaxed text-muted-foreground">
                    {(sum.bullets || []).map((b, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-foreground">•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <StoryFocus article={article} translated={translated} />
              <Button asChild size="sm">
                <a href={article.link} target="_blank" rel="noopener noreferrer">
                  {t('common.readMore', 'Read story')} →
                </a>
              </Button>
              <Button variant="outline" size="sm" onClick={sum.trigger}>
                {sum.loading ? 'Summarizing…' : sum.open && sum.bullets ? 'Hide Brief' : '3-Bullet AI Brief'}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => toggleBookmark(article)}>
                {saved ? 'Saved ★' : 'Save ☆'}
              </Button>
            </div>
            <span className="font-mono text-micro text-muted-foreground tabular-nums">
              {article.source}
              {pub ? ` · ${pub}` : ''}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

const MemoNewsCard = memo(function NewsCard({ article, featured = false }) {
  if (featured) return <FeaturedCard article={article} />
  return <CompactCard article={article} />
})

export default MemoNewsCard
