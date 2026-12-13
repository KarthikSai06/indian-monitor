import StoryFocus from '../components/StoryFocus'
import { useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import EducationPathways from '../components/EducationPathways'
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from '../components/liquid-glass/glass-accordion'
import { GlassButton } from '../components/liquid-glass/glass-button'
import { GlassTabs } from '../components/liquid-glass/glass-tabs'
import {
  JaaliLatticeLayer,
  KhadiTricolorBar,
  LotusMedallion,
  TricolorTriad,
} from '../components/IndianMotifs'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { fetchEducationNews } from '../lib/api'
import useStore from '../store/useStore'

const EDU_KEYWORDS = {
  Exams: ['exam', 'upsc', 'neet', 'jee', 'cat ', 'gate ', 'ssc', 'kpsc', 'mpsc', 'ibps', 'rrb', 'cuet', 'clat', 'ugc net', 'ctet', 'ntse', 'kvpy', 'olympiad', 'entrance', 'aptitude', 'competitive', 'test date', 'admit card', 'hall ticket', 'syllabus'],
  Results: ['result', 'merit list', 'cut-off', 'cutoff', 'topper', 'rank', 'scorecard', 'marksheet', 'pass percentage', 'declared', 'announcement', 'counseling', 'counselling', 'allotment', 'admission', 'seat'],
  Jobs: ['job', 'recruit', 'vacancy', 'hiring', 'intern', 'placement', 'government job', 'sarkari', 'walk-in', 'fresher', 'apply online', 'application form', 'notification', 'employment', 'career opportunity'],
  Materials: ['study material', 'notes', 'pdf', 'question paper', 'previous year', 'pyq', 'mock test', 'practice', 'sample paper', 'worksheet', 'textbook', 'ebook', 'download', 'solution', 'answer key'],
  Career: ['career', 'guidance', 'counseling', 'counselling', 'skill', 'certification', 'diploma', 'degree', 'workshop', 'seminar', 'training', 'mentorship', 'roadmap'],
  Scholarships: ['scholarship', 'fellowship', 'stipend', 'financial aid', 'grant', 'bursary', 'merit-based', 'need-based', 'education loan', 'fee waiver'],
  Learning: ['course', 'tutorial', 'video lecture', 'online class', 'mooc', 'nptel', 'swayam', 'coursera', 'edx', 'udemy', 'e-learning', 'bootcamp', 'webinar', 'free course', 'coding', 'learn'],
  College: ['college', 'university', 'circular', 'timetable', 'fee', 'hostel', 'convocation', 'affiliation', 'naac', 'campus', 'reopening', 'academic calendar', 'semester', 'dean', 'registrar', 'autonomous'],
}

const CATEGORY_CARDS = [
  { id: 'exams', title: 'Exams & Notifications', desc: 'Latest exam alerts', badge: '128 new' },
  { id: 'results', title: 'Results & Admissions', desc: 'Results, cut-offs, counselling', badge: '42 updates' },
  { id: 'jobs', title: 'Jobs & Internships', desc: 'Govt & private roles', badge: '86 new' },
  { id: 'materials', title: 'Study Materials', desc: 'Notes, PYQs, PDFs', badge: '245 files' },
  { id: 'learning', title: 'Learning Resources', desc: 'Courses, lectures, tutorials', badge: '63 new' },
  { id: 'college', title: 'College Updates', desc: 'Circulars, timetables, fees', badge: '17 updates' },
  { id: 'career', title: 'Career Guidance', desc: 'Roadmaps, skills, streams', badge: '39 articles' },
]

const SUB_TABS = [
  { id: 'all', label: 'All' },
  { id: 'exams', label: 'Exams' },
  { id: 'results', label: 'Results' },
  { id: 'jobs', label: 'Jobs' },
  { id: 'materials', label: 'Materials' },
  { id: 'learning', label: 'Learning' },
  { id: 'college', label: 'College' },
  { id: 'career', label: 'Career' },
  { id: 'scholarships', label: 'Scholarships' },
]

const RECOMMENDED = [
  { title: 'Upcoming Exams', desc: '12 exams this month', filter: 'exams' },
  { title: 'Top Internships', desc: '56 open opportunities', filter: 'jobs' },
  { title: 'Free Courses', desc: 'Curated skill pathways', filter: 'learning' },
  { title: 'Career Paths', desc: 'Explore streams & roles', filter: 'career' },
]

const FALLBACK_ALERTS = [
  { id: 1, text: 'Check official NTA, UPSC & SSC calendars for active exam application windows.', type: 'info', search: 'NTA UPSC SSC official exam calendar 2026' },
  { id: 2, text: 'SWAYAM & NPTEL open enrollment courses updated weekly across engineering & sciences.', type: 'info', search: 'SWAYAM NPTEL courses registration' },
]

const EXAM_TIMELINE = [
  { exam: 'UPSC CSE', body: 'UPSC', window: 'Prelims (May) · Mains (Aug–Sep)', url: 'https://upsc.gov.in' },
  { exam: 'JEE Main', body: 'NTA', window: 'Session 1 (Jan) · Session 2 (Apr)', url: 'https://jeemain.nta.nic.in' },
  { exam: 'NEET UG', body: 'NTA', window: 'Annual Exam (May) · Counselling (Jul–Sep)', url: 'https://neet.nta.nic.in' },
  { exam: 'GATE', body: 'IIT / IISc', window: 'Exam (Feb) · Scorecard (Mar)', url: 'https://gate2026.iitg.ac.in' },
  { exam: 'CAT', body: 'IIMs', window: 'Exam (Nov) · Interviews (Jan–Mar)', url: 'https://iimcat.ac.in' },
  { exam: 'SSC CGL', body: 'SSC', window: 'Tier-I & Tier-II Rolling Cycles', url: 'https://ssc.gov.in' },
]

function getAlertUrl(alert) {
  return `https://www.google.com/search?q=${encodeURIComponent(alert.search)}`
}

const STATE_MAP = {
  karnataka: 'Karnataka',
  bengaluru: 'Karnataka',
  bangalore: 'Karnataka',
  delhi: 'Delhi',
  'new delhi': 'Delhi',
  mumbai: 'Maharashtra',
  maharashtra: 'Maharashtra',
  pune: 'Maharashtra',
  chennai: 'Tamil Nadu',
  'tamil nadu': 'Tamil Nadu',
  hyderabad: 'Telangana',
  telangana: 'Telangana',
  kolkata: 'West Bengal',
  'west bengal': 'West Bengal',
  lucknow: 'Uttar Pradesh',
  kerala: 'Kerala',
  rajasthan: 'Rajasthan',
  gujarat: 'Gujarat',
  bihar: 'Bihar',
  'madhya pradesh': 'Madhya Pradesh',
  punjab: 'Punjab',
  assam: 'Assam',
  odisha: 'Odisha',
  india: 'India',
}

function detectState(text) {
  const lower = text.toLowerCase()
  for (const [kw, state] of Object.entries(STATE_MAP)) {
    if (lower.includes(kw)) return state
  }
  return 'India'
}

function detectEduCategory(title, desc) {
  const text = `${title} ${desc}`.toLowerCase()
  const scores = {}
  for (const [cat, keywords] of Object.entries(EDU_KEYWORDS)) {
    let score = 0
    for (const kw of keywords) {
      if (text.includes(kw)) score++
    }
    if (score > 0) scores[cat] = score
  }
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1])
  return sorted.length > 0 ? sorted[0][0] : 'Exams'
}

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

const ALERT_VARIANT = {
  urgent: 'removed',
  warning: 'improved',
  info: 'outline',
}

function AlertPanel({ isOpen, onClose, alerts = FALLBACK_ALERTS }) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      ref={panelRef}
      className="fixed inset-x-4 top-20 z-50 max-h-[75vh] overflow-y-auto rounded-2xl border border-border bg-surface p-2 shadow-xl sm:absolute sm:inset-x-auto sm:top-11 sm:right-0 sm:w-[360px]"
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <span className="text-body-sm font-medium text-foreground">Live Exam &amp; Notice Alerts</span>
        <Badge variant="removed" size="sm">
          {alerts.length} active
        </Badge>
      </div>
      <div className="divide-y divide-border">
        {alerts.map((alert) => (
          <button
            key={alert.id}
            type="button"
            onClick={() => window.open(alert.link || getAlertUrl(alert), '_blank', 'noopener,noreferrer')}
            className="flex w-full items-start gap-3 px-3 py-3 text-left transition-colors hover:bg-accent/50"
          >
            <div className="min-w-0 flex-1">
              <p className="text-caption font-medium text-foreground">{alert.text}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <Badge variant={ALERT_VARIANT[alert.type] || 'outline'} size="sm">
                  {alert.type}
                </Badge>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {alert.link ? 'Read notice ↗' : 'Search notice ↗'}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

const INDIAN_STATES = ['All India', 'Karnataka', 'Tamil Nadu', 'Maharashtra', 'Delhi', 'Kerala', 'Telangana', 'West Bengal', 'Uttar Pradesh', 'Rajasthan', 'Gujarat', 'Bihar', 'Madhya Pradesh', 'Punjab', 'Assam', 'Odisha']
const INTEREST_TAGS = [
  { id: 'upsc', label: 'UPSC' },
  { id: 'neet', label: 'NEET' },
  { id: 'jee', label: 'JEE' },
  { id: 'ssc', label: 'SSC' },
  { id: 'gate', label: 'GATE' },
  { id: 'cat', label: 'CAT' },
  { id: 'kpsc', label: 'KPSC' },
  { id: 'banking', label: 'Banking' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'medical', label: 'Medical' },
  { id: 'law', label: 'Law' },
]

function ProfilePanel({ isOpen, onClose }) {
  const panelRef = useRef(null)
  const [selectedState, setSelectedState] = useState(() => localStorage.getItem('edu_state') || 'All India')
  const [interests, setInterests] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('edu_interests') || '[]')
    } catch {
      return []
    }
  })
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem('gemini_key') || localStorage.getItem('ai_key') || '',
  )
  const [showKey, setShowKey] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen, onClose])

  const toggleInterest = (id) => {
    setInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleSave = () => {
    localStorage.setItem('edu_state', selectedState)
    localStorage.setItem('edu_interests', JSON.stringify(interests))
    if (apiKey.trim()) {
      localStorage.setItem('gemini_key', apiKey.trim())
      localStorage.setItem('ai_key', apiKey.trim())
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!isOpen) return null

  return (
    <div
      ref={panelRef}
      className="fixed inset-x-4 top-20 z-50 max-h-[75vh] overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-xl sm:absolute sm:inset-x-auto sm:top-11 sm:right-0 sm:w-[340px]"
    >
      <div className="border-b border-border pb-3">
        <div className="text-body-sm font-medium text-foreground">Education Preferences</div>
        <div className="font-mono text-micro text-muted-foreground">Personalize exams &amp; state updates</div>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <label className="mb-1.5 block font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
            State / Region
          </label>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="h-9 w-full rounded-xl border border-border bg-background px-3 text-caption text-foreground focus:border-foreground focus:outline-none"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="mb-1.5 block font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
            Exam Focus
          </span>
          <div className="flex flex-wrap gap-1.5">
            {INTEREST_TAGS.map((tag) => {
              const isSelected = interests.includes(tag.id)
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleInterest(tag.id)}
                  className={`rounded-full border px-2.5 py-1 text-micro font-medium transition-colors ${
                    isSelected
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tag.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
            Gemini API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Optional fallback enrichment key…"
              className="h-9 w-full rounded-xl border border-border bg-background pr-14 pl-3 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute top-1/2 right-3 -translate-y-1/2 font-mono text-micro text-muted-foreground"
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <Button className="w-full" size="sm" onClick={handleSave}>
          {saved ? 'Saved' : 'Save preferences'}
        </Button>
      </div>
    </div>
  )
}

function UpdateCard({ article }) {
  const cat =
    article.category ||
    article.eduCategory ||
    detectEduCategory(article.title || '', article.description || '')
  const state = article.state || detectState(`${article.title} ${article.description || ''}`)
  const isMaterial = cat === 'Materials' || article.hasDownload
  const articleUrl = article.link && article.link !== '#' ? article.link : null
  const pub = timeAgo(article.pubDate || article.publishedAt)

  return (
    <article className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-foreground/30">
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <Badge variant="outline" size="sm">
            {cat}
          </Badge>
          {pub ? (
            <span className="font-mono text-micro text-muted-foreground tabular-nums">{pub}</span>
          ) : null}
        </div>

        <h3 className="line-clamp-2 text-body font-medium leading-snug text-foreground">
          {article.title}
        </h3>

        {article.description ? (
          <p className="mt-1.5 line-clamp-2 text-caption leading-relaxed text-muted-foreground">
            {article.description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <span className="font-mono text-micro text-muted-foreground">{state}</span>
        <div className="flex flex-wrap items-center gap-2.5">
          <StoryFocus article={{ ...article, link: articleUrl }} compact />
          <BookmarkBtn article={article} />
          {articleUrl ? (
            <a
              href={articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-micro font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            >
              {isMaterial ? 'Download PDF ↗' : 'Read notice →'}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  )
}

function BookmarkBtn({ article }) {
  const { toggleBookmark, isBookmarked } = useStore()
  const key = article.id || article.link || article.title
  const saved = isBookmarked(key)
  return (
    <button
      type="button"
      onClick={() =>
        toggleBookmark({
          id: key,
          kind: 'education',
          title: article.title,
          subtitle: article.source || article.category || 'Education',
          link: article.link,
          route: '/education',
        })
      }
      className="font-mono text-[10px] text-muted-foreground hover:text-foreground"
    >
      {saved ? 'Saved ★' : 'Save ☆'}
    </button>
  )
}

export default function Education() {
  const [activeTab, setActiveTab] = useState('all')
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showAlerts, setShowAlerts] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  const handleRecommendedFilter = useCallback((filter) => {
    setActiveFilter(filter)
    setActiveTab('all')
    setPage(1)
    setTimeout(() => {
      document.getElementById('latest-updates-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }, 100)
  }, [])

  const effectiveFilter = activeFilter !== 'all' ? activeFilter : activeTab

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['education-news', effectiveFilter, page, search],
    queryFn: () =>
      fetchEducationNews({
        category: effectiveFilter,
        page,
        search: search.trim(),
      }),
    placeholderData: (prev) => prev,
    refetchInterval: 5 * 60 * 1000,
    retry: 2,
    retryDelay: 1200,
  })

  let articles = data?.articles || []
  articles = articles.map((a, idx) => ({
    ...a,
    _uid: `edu-${idx}-${(a.id || '').slice(0, 20)}`,
    eduCategory: a.category || detectEduCategory(a.title || '', a.description || ''),
  }))
  const seen = new Set()
  articles = articles.filter((a) => {
    const key = a.title || a.link || a._uid
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  const stats = data?.stats || {}
  const liveAlerts = articles.length > 0
    ? articles.slice(0, 5).map((a, idx) => ({
        id: a.id || idx + 1,
        text: a.title,
        type: a.importance >= 4 ? 'urgent' : idx < 2 ? 'warning' : 'info',
        link: a.link,
        search: a.title,
      }))
    : FALLBACK_ALERTS

  return (
    <div className="min-w-0">
      <div className="sticky top-16 z-20 border-b border-rail bg-background/85 backdrop-blur-md">
        <KhadiTricolorBar className="opacity-70" />
        <div className="flex min-w-0 flex-col gap-3 px-4 py-3 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 max-w-full overflow-x-auto pb-1 md:pb-0">
            <GlassTabs
              size="sm"
              aria-label="Education category"
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value)
                setActiveFilter('all')
                setPage(1)
              }}
              options={SUB_TABS.map((tab) => ({ value: tab.id, label: tab.label }))}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exams, notices…"
              className="h-9 min-w-0 flex-1 rounded-full border border-border bg-surface px-3.5 text-caption text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none md:w-52"
            />

            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowAlerts(!showAlerts)
                  setShowProfile(false)
                }}
              >
                Alerts ({liveAlerts.length})
              </Button>
              <AlertPanel isOpen={showAlerts} alerts={liveAlerts} onClose={() => setShowAlerts(false)} />
            </div>

            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowProfile(!showProfile)
                  setShowAlerts(false)
                }}
              >
                Prefs
              </Button>
              <ProfilePanel isOpen={showProfile} onClose={() => setShowProfile(false)} />
            </div>
          </div>
        </div>
      </div>

      <div className="page space-y-8">
        <div className="relative overflow-hidden rounded-[28px] border border-border-strong bg-stage p-5 sm:p-7">
          <JaaliLatticeLayer className="opacity-[0.04] dark:opacity-[0.06]" />
          <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
              <TricolorTriad />
              <LotusMedallion className="size-3.5 text-foreground/80" />
              <span>Learning &amp; Exam Horizon · शिक्षा</span>
            </div>
            <Badge variant="outline" size="sm">
              {liveAlerts.length} live notices
            </Badge>
          </div>
          <GlassAccordion variant="tiles" type="single" collapsible defaultValue={`alert-${liveAlerts[0]?.id}`}>
            {liveAlerts.slice(0, 3).map((alert) => (
              <GlassAccordionItem key={alert.id} value={`alert-${alert.id}`}>
                <GlassAccordionTrigger>{alert.text}</GlassAccordionTrigger>
                <GlassAccordionContent>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-muted-foreground">
                    <span>Priority level: {alert.type.toUpperCase()}</span>
                    <a
                      href={alert.link || getAlertUrl(alert)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-micro font-medium text-foreground underline underline-offset-4"
                    >
                      {alert.link ? 'Read official update ↗' : 'Search official notice ↗'}
                    </a>
                  </div>
                </GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordion>
        </div>

        <div className="bm-stagger grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {CATEGORY_CARDS.map((card) => {
            const active = activeFilter === card.id
            const statKey = card.id.charAt(0).toUpperCase() + card.id.slice(1)
            const liveCount = stats[statKey]
            return (
              <button
                key={card.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(card.id === activeFilter ? 'all' : card.id)}
                className={`press flex flex-col items-start justify-between rounded-2xl border p-4 text-left backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 ${
                  active
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-surface/90 text-foreground hover:border-foreground/30'
                }`}
              >
                <div>
                  <div className="text-caption font-medium leading-snug">{card.title}</div>
                  <div
                    className={`mt-1 text-micro ${
                      active ? 'text-background/75' : 'text-muted-foreground'
                    }`}
                  >
                    {card.desc}
                  </div>
                </div>
                <span
                  className={`mt-3 font-mono text-[10px] ${
                    active ? 'text-background/85' : 'text-muted-foreground'
                  }`}
                >
                  {typeof liveCount === 'number' ? `${liveCount} live` : card.badge}
                </span>
              </button>
            )
          })}
        </div>

        <section id="latest-updates-section">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-[clamp(1.25rem,1.05rem+0.9vw,1.625rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
              Latest Updates
            </h2>
            {activeFilter !== 'all' ? (
              <Button variant="outline" size="sm" onClick={() => setActiveFilter('all')}>
                Clear filter
              </Button>
            ) : null}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton h-44 rounded-2xl" />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface py-12 text-center">
              <p className="text-body font-medium text-foreground">No education updates found</p>
              <p className="mt-1 text-caption text-muted-foreground">
                Try another category or search term.
              </p>
            </div>
          ) : (
            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3">
              {articles.slice(0, Math.max(9, page * 9)).map((a) => (
                <UpdateCard key={a._uid} article={a} />
              ))}
            </div>
          )}

          {data?.hasMore && !isLoading ? (
            <div className="mt-6 flex justify-center">
              <GlassButton
                material="tinted"
                size="md"
                onClick={() => setPage((p) => p + 1)}
                disabled={isFetching}
              >
                {isFetching ? 'Loading…' : 'Load more updates →'}
              </GlassButton>
            </div>
          ) : null}
        </section>

        <section className="bm-defer-band">
          <h2 className="mb-4 font-display text-[clamp(1.25rem,1.05rem+0.9vw,1.625rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
            Recommended Tracks
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RECOMMENDED.map((r) => (
              <button
                key={r.title}
                type="button"
                onClick={() => handleRecommendedFilter(r.filter)}
                className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4 text-left transition-colors hover:border-foreground/30 hover:bg-accent/50"
              >
                <div>
                  <div className="text-body-sm font-medium text-foreground">{r.title}</div>
                  <div className="mt-0.5 text-caption text-muted-foreground">{r.desc}</div>
                </div>
                <span className="font-mono text-caption text-muted-foreground">→</span>
              </button>
            ))}
          </div>
        </section>

        <section className="bm-defer-band">
          <h2 className="mb-4 font-display text-[clamp(1.25rem,1.05rem+0.9vw,1.625rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
            National Exam Calendar &amp; Official Portals
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EXAM_TIMELINE.map((ex) => (
              <a
                key={ex.exam}
                href={ex.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 no-underline transition-colors hover:border-foreground/30 hover:bg-accent/40"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-body-sm font-medium text-foreground">{ex.exam}</span>
                    <Badge variant="outline" size="sm">{ex.body}</Badge>
                  </div>
                  <div className="mt-1 text-caption text-muted-foreground">{ex.window}</div>
                </div>
                <span className="font-mono text-caption text-muted-foreground">↗</span>
              </a>
            ))}
          </div>
        </section>

        <EducationPathways />
      </div>
    </div>
  )
}
