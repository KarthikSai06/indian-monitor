import NumberFlow from '@number-flow/react'
import { useEffect, useRef, useState } from 'react'
import { GlassButton } from '../components/liquid-glass/glass-button'
import { GlassCard } from '../components/liquid-glass/glass-card'
import { GlassInput } from '../components/liquid-glass/glass-input'
import { GlassSlideToConfirm } from '../components/liquid-glass/glass-slide-to-confirm'
import { SWEEP, pullPage, sweepFrom, sweepPage } from '../components/liquid-glass/glass-sweep'
import { GlassTabs } from '../components/liquid-glass/glass-tabs'
import { GlassToaster, toast } from '../components/liquid-glass/glass-toast'
import Header from '../components/layout/Header'
import { useAuth } from '../context/auth-context'
import { FrameSection, SiteFooter } from '../site/chrome'
import { DESK_ROUTES, column } from '../site/frame-tokens'
import { TickerBand } from '../site/TickerBand'

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.02 10.02 0 001 12c0 1.61.39 3.14 1.07 4.5l3.77-2.41z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
)

const EyeIcon = ({ open }) =>
  open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )

const MARKET_PREVIEW = {
  sensex: { val: 78534.6, unit: 'pts', sub: 'BSE Sensex · +0.38%' },
  nifty: { val: 23685.4, unit: 'pts', sub: 'NSE Nifty 50 · +0.42%' },
  inr: { val: 86.75, unit: 'INR', sub: 'USD / INR Spot · -0.08%' },
}

const FACTS = [
  { fig: 'Fig 0.1', stat: '36', title: 'states & UTs', body: 'Dedicated news streams and regional weather bulletins across every Indian state and territory.' },
  { fig: 'Fig 0.2', stat: '16', title: 'Indian languages', body: 'Read dispatches in English, Hindi, Tamil, Telugu, Kannada, Bengali, Marathi, and nine more scripts.' },
  { fig: 'Fig 0.3', stat: '6', title: 'live intelligence desks', body: 'Incident maps, national news, markets & commodities, weather, festivals, and education pathways.' },
]

function PreviewAnnotations() {
  const note = 'flex h-0 items-center gap-2.5 font-mono text-micro whitespace-nowrap text-muted-foreground'
  const line = 'h-px w-10 bg-[linear-gradient(to_right,var(--border-strong)_50%,transparent_0)] bg-[size:4px_1px]'
  const dot = 'size-[5px] rounded-full bg-foreground/35'
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden @min-[1080px]:block">
      <div className="absolute top-1/2 right-[calc(50%+312px)] flex flex-col items-end">
        {['scope: 36 states', 'scripts: 16 langs'].map((n, k) => (
          <span key={n} className={note} style={{ translate: `0 ${k ? 22 : -22}px` }}>
            {n}
            <span className={line} />
            <span className={dot} />
          </span>
        ))}
      </div>
      <div className="absolute top-1/2 left-[calc(50%+312px)] flex flex-col items-start">
        {['markets: NSE / BSE', 'telemetry: IST live'].map((n, k) => (
          <span key={n} className={note} style={{ translate: `0 ${k ? 22 : -22}px` }}>
            <span className={dot} />
            <span className={line} />
            {n}
          </span>
        ))}
      </div>
    </div>
  )
}

const at = (d, rise) => ({ '--d': `${d}s`, ...(rise ? { '--rise': rise } : {}) })
const h2 = 'font-display text-[32px] leading-[1.06] tracking-[-0.01em] text-balance text-foreground sm:text-[48px]'

export default function LandingPage() {
  const { login, signup, loginWithGoogle } = useAuth()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [preview, setPreview] = useState('today')
  const [asset, setAsset] = useState('sensex')
  const slideRef = useRef(null)
  const accessRef = useRef(null)

  useEffect(() => {
    const pill = slideRef.current?.querySelector('[role="slider"]')
    if (pill) return pullPage(pill, 'center')
  }, [])

  useEffect(() => {
    const id = window.setTimeout(() => {
      document.documentElement.setAttribute('data-entered', '')
      try {
        sessionStorage.setItem('bm-entered', '1')
      } catch {
        // ignore storage errors
      }
    }, 2800)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('error') === 'google_failed') {
      setErrorMsg('Google sign-in failed. Please try again.')
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  const scrollToAccess = () => {
    accessRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const input = accessRef.current?.querySelector('input[type="email"]')
    window.setTimeout(() => input?.focus(), 420)
  }

  const openAccessSweep = async () => {
    const pill = slideRef.current?.querySelector('[role="slider"]')
    if (pill) {
      const work = new Promise((leaned) => window.setTimeout(leaned, Math.min(SWEEP.gather, 750)))
      if (
        sweepPage({
          ...sweepFrom(pill, 'center'),
          under: null,
          colors: null,
          tune: { edge: 30, tones: 0.15, linger: 0.3, sink: 1, beat: 280 },
          work,
          change: () => scrollToAccess(),
        })
      ) {
        return work
      }
    }
    scrollToAccess()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        await signup(name, email, password)
        setSuccessMsg('Account created!')
        toast.success('Account created', { description: 'Opening your Bharat Monitor workspace.' })
      }
    } catch (err) {
      setErrorMsg(err.message)
      toast.error('Authentication failed', { description: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  const switchMode = () => {
    setMode((m) => (m === 'login' ? 'signup' : 'login'))
    setErrorMsg('')
    setSuccessMsg('')
    setName('')
    setEmail('')
    setPassword('')
  }

  const activeAsset = MARKET_PREVIEW[asset]

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <TickerBand to="#access" />
      <Header transparentOverHero />

      <main className="-mt-16 flex-1">
        {/* ── Hero ── */}
        <section className="relative overflow-hidden">
          <div className={`${column} bg-background`}>
            <div className="relative flex min-h-[max(560px,calc(100svh-var(--band,0px)))] flex-col items-center justify-center px-4 pt-28 pb-20 text-center sm:px-5 sm:pt-32 sm:pb-24">
              <h1 className="font-display text-[46px] leading-[1.0] tracking-[-0.015em] text-balance text-foreground sm:text-[clamp(46px,7.2vw,104px)] sm:whitespace-nowrap">
                <span className="enter -m-6 block p-6" style={at(0.4)}>
                  India, through a clearer lens.
                </span>
              </h1>
              <p className="enter mt-6 max-w-[42ch] text-lead leading-relaxed text-balance text-muted-foreground sm:text-[19px]" style={at(0.6, '12px')}>
                News, markets, weather, and regional intelligence across 36 states and 16 languages.
              </p>
              <div ref={slideRef} className="enter mt-12 flex w-full justify-center" style={at(0.75, '12px')}>
                <div data-sweep-keep="" className="-mx-20 -mt-8 -mb-28 box-content w-full max-w-sm rounded-[80px] px-20 pt-8 pb-28">
                  <GlassSlideToConfirm size="xl" fill={false} pendingLabel="Opening" successLabel="Ready" onConfirm={openAccessSweep}>
                    Slide to sign in
                  </GlassSlideToConfirm>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Live Edition Showcase Tiles ── */}
        <FrameSection id="preview" inner="px-6 py-20 sm:px-10 md:py-28">
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Lead full-width interactive preview tile with callout annotations */}
            <article className="group/tile @container relative flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-stage sm:col-span-2">
              <div className="flex min-h-[360px] w-full flex-1 flex-col items-center justify-center gap-6 px-5 pt-14 pb-4 sm:min-h-[460px] sm:px-6 sm:pt-18">
                <div
                  className="relative flex w-full max-w-[540px] justify-center overflow-hidden rounded-3xl px-4 py-8 sm:px-6 sm:py-10"
                  style={{ background: 'linear-gradient(155deg, #0a84ff 0 28%, #5e5ce6 28% 58%, #f97316 58% 82%, #138808 82%)' }}
                >
                  <div aria-hidden className="absolute inset-0">
                    <span className="absolute -top-12 left-[6%] size-40 rounded-full bg-[#ffd60a]" />
                    <span className="absolute top-[38%] right-[6%] size-48 rounded-full bg-[#30d158]" />
                    <span className="absolute -bottom-14 left-[28%] size-44 rounded-full bg-white" />
                  </div>
                  <div className="relative grid w-full max-w-[380px] gap-3">
                    <GlassCard className="p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold tracking-wide uppercase opacity-65">Your daily briefing</span>
                        <span className="font-mono text-[11px] opacity-65">IST LIVE</span>
                      </div>
                      <p className="mt-2 text-[19px] leading-tight font-semibold tracking-[-0.02em]">
                        {preview === 'today' ? 'The stories behind the headlines.' : 'Step back. See the bigger picture.'}
                      </p>
                      <p className="mt-1.5 text-[13px] opacity-75">
                        {preview === 'today'
                          ? 'National reporting, state-by-state feeds, and verified regional signals.'
                          : 'Track weekly momentum across Sensex, monsoon systems, and policy updates.'}
                      </p>
                    </GlassCard>
                  </div>
                </div>
                <GlassTabs
                  aria-label="Preview period"
                  value={preview}
                  onValueChange={setPreview}
                  options={[
                    { value: 'today', label: 'Today' },
                    { value: 'week', label: 'This week' },
                  ]}
                />
              </div>
              <PreviewAnnotations />
              <a href="#access" className="group/link relative flex items-end justify-between gap-6 px-7 pt-4 pb-6">
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-[19px] leading-tight font-semibold tracking-[-0.02em] text-foreground">National Intelligence Frame</span>
                  <span className="max-w-[44ch] text-body-sm leading-snug text-muted-foreground">
                    Live regional news, incident telemetry, and 16-language instant translation in one calm shell.
                  </span>
                </span>
              </a>
            </article>

            {/* Markets tile */}
            <article className="relative flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-stage">
              <div className="flex min-h-[300px] w-full flex-1 flex-col items-center justify-center gap-7 px-5 pt-12 pb-6 sm:min-h-[380px]">
                <div className="text-center">
                  <p className="text-5xl font-semibold tracking-tight text-foreground tabular-nums">
                    <NumberFlow value={activeAsset.val} locales="en-IN" />
                    <span className="ml-1.5 text-xl font-medium text-muted-foreground">{activeAsset.unit}</span>
                  </p>
                  <p className="mt-2 text-body-sm text-muted-foreground">{activeAsset.sub}</p>
                </div>
                <GlassTabs
                  aria-label="Market benchmark"
                  value={asset}
                  onValueChange={setAsset}
                  options={[
                    { value: 'sensex', label: 'Sensex' },
                    { value: 'nifty', label: 'Nifty 50' },
                    { value: 'inr', label: 'USD/INR' },
                  ]}
                />
              </div>
              <div className="px-7 pt-2 pb-6">
                <p className="text-[19px] leading-tight font-semibold tracking-[-0.02em] text-foreground">Markets &amp; Macro</p>
                <p className="mt-1 text-body-sm text-muted-foreground">Sensex, Nifty, global benchmarks, commodities, and rupee cross rates.</p>
              </div>
            </article>

            {/* Weather tile */}
            <article className="relative flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-stage">
              <div className="flex min-h-[300px] w-full flex-1 items-center justify-center px-5 pt-12 pb-6 sm:min-h-[380px]">
                <div
                  className="relative flex w-full max-w-sm justify-center overflow-hidden rounded-3xl px-4 py-8"
                  style={{ background: 'linear-gradient(155deg, #0a84ff 0 32%, #0d9488 32% 66%, #ff9f0a 66%)' }}
                >
                  <div aria-hidden className="absolute inset-0">
                    <span className="absolute -top-8 left-[10%] size-28 rounded-full bg-[#ffd60a]" />
                    <span className="absolute right-[8%] bottom-[-20px] size-36 rounded-full bg-[#30d158]" />
                  </div>
                  <div className="relative grid w-full grid-cols-2 gap-3">
                    <GlassCard className="p-3.5">
                      <p className="text-[10px] font-semibold uppercase opacity-65">New Delhi</p>
                      <p className="mt-2 text-[28px] leading-none font-semibold tabular-nums">26°C</p>
                      <p className="mt-1 text-[11px] opacity-75">Clear · 48% RH</p>
                    </GlassCard>
                    <GlassCard className="p-3.5">
                      <p className="text-[10px] font-semibold uppercase opacity-65">Bengaluru</p>
                      <p className="mt-2 text-[28px] leading-none font-semibold tabular-nums">22°C</p>
                      <p className="mt-1 text-[11px] opacity-75">Showers · 24 km/h</p>
                    </GlassCard>
                  </div>
                </div>
              </div>
              <div className="px-7 pt-2 pb-6">
                <p className="text-[19px] leading-tight font-semibold tracking-[-0.02em] text-foreground">All-India Weather</p>
                <p className="mt-1 text-body-sm text-muted-foreground">Live IMD advisories, temperatures, wind speeds, and 7-day state forecasts.</p>
              </div>
            </article>
          </div>
        </FrameSection>

        {/* ── Coverage ── */}
        <FrameSection id="coverage" inner="px-6 pt-24 pb-32 sm:pt-28 md:pb-40">
          <p className="mx-auto max-w-[30ch] text-center font-display text-[26px] leading-[1.18] tracking-[-0.01em] text-balance sm:text-[36px]">
            <span className="text-foreground">One place. Many perspectives.</span>{' '}
            <span className="text-muted-foreground">Every desk brings verified Indian data and context into one calm view.</span>
          </p>
          <ul className="mx-auto mt-10 flex max-w-[52rem] flex-wrap justify-center gap-x-5 gap-y-2 text-body text-muted-foreground">
            {DESK_ROUTES.map((d) => (
              <li key={d.to}>
                <a href="#access" className="transition-colors duration-150 hover:text-foreground">
                  {d.label}
                </a>
              </li>
            ))}
          </ul>
        </FrameSection>

        {/* ── Facts ── */}
        <FrameSection inner="px-6 py-28 sm:px-10 md:py-40">
          <h2 className={`${h2} mx-auto max-w-[20ch] text-center`}>Built to stay out of your way</h2>
          <div className="mt-16 grid gap-14 md:mt-24 md:grid-cols-3 md:gap-8">
            {FACTS.map((item) => (
              <div key={item.fig} className="flex flex-col items-center text-center">
                <p className="font-mono text-caption text-muted-foreground">{item.fig}</p>
                <p className="mt-6 text-[64px] leading-none font-semibold tracking-[-0.05em] text-foreground tabular-nums sm:text-[80px]">{item.stat}</p>
                <p className="mt-4 text-lead font-medium tracking-[-0.01em] text-foreground">{item.title}</p>
                <p className="mt-3 max-w-[32ch] text-body leading-relaxed text-pretty text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </FrameSection>

        {/* ── Access / Sign-in Inset Panel ── */}
        <FrameSection id="access" className="scroll-mt-16" inner="p-2 sm:p-3">
          <div
            ref={accessRef}
            className="rounded-[28px] bg-[linear-gradient(to_bottom,var(--background),var(--muted)_420px)] px-6 pt-20 pb-14 sm:px-12 md:pt-24 md:pb-16"
          >
            <div className="mx-auto grid max-w-[960px] gap-10 md:grid-cols-[1fr_1.1fr] md:items-start">
              <div className="flex flex-col gap-4">
                <p className="font-mono text-caption text-muted-foreground">ACCESS YOUR WORKSPACE</p>
                <h2 className="font-display text-[32px] leading-[1.06] tracking-[-0.01em] text-foreground sm:text-[42px]">
                  {mode === 'login' ? 'Stay close to what matters.' : 'Create your monitor account.'}
                </h2>
                <p className="max-w-[38ch] text-body text-muted-foreground">
                  Sign in with Google or email to unlock the live incident map, personalized AI briefings, and 36-state feeds.
                </p>
                <div className="pt-2">
                  <GlassButton size="lg" className="w-full sm:w-auto" onClick={loginWithGoogle} id="landing-google-btn" icon={<GoogleIcon />} iconPosition="start">
                    Continue with Google
                  </GlassButton>
                </div>
                <p className="pt-2 text-body-sm text-muted-foreground">
                  {mode === 'login' ? 'New to Bharat Monitor? ' : 'Already have an account? '}
                  <button
                    type="button"
                    onClick={switchMode}
                    id="landing-mode-switch"
                    className="cursor-pointer font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
                  >
                    {mode === 'login' ? 'Create an account' : 'Sign in'}
                  </button>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-6">
                {errorMsg && (
                  <p className="bm-inline-message" role="alert">
                    {errorMsg}
                  </p>
                )}
                {successMsg && (
                  <p className="bm-inline-message" role="status">
                    {successMsg}
                  </p>
                )}
                {mode === 'signup' && (
                  <label className="bm-field-label">
                    Full name
                    <GlassInput
                      className="w-full"
                      size="lg"
                      name="name"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={name}
                      onValueChange={setName}
                      required
                      clearLabel="Clear name"
                    />
                  </label>
                )}
                <label className="bm-field-label">
                  Email address
                  <GlassInput
                    className="w-full"
                    size="lg"
                    name="email"
                    autoComplete="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onValueChange={setEmail}
                    required
                    clearLabel="Clear email"
                  />
                </label>
                <label className="bm-field-label">
                  Password
                  <GlassInput
                    className="w-full"
                    size="lg"
                    name="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    type={showPw ? 'text' : 'password'}
                    placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'}
                    value={password}
                    onValueChange={setPassword}
                    required
                    minLength={mode === 'signup' ? 6 : undefined}
                    clearable={false}
                    end={
                      <button
                        type="button"
                        className="cursor-pointer"
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPw((v) => !v)}
                      >
                        <EyeIcon open={showPw} />
                      </button>
                    }
                  />
                </label>
                <GlassButton
                  size="lg"
                  type="submit"
                  material="tinted"
                  className="mt-2 w-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  disabled={submitting}
                  id="landing-submit-btn"
                >
                  {submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
                </GlassButton>
                <p className="text-center text-micro text-faint">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
              </form>
            </div>
          </div>
        </FrameSection>
      </main>

      <SiteFooter authenticated={false} />
      <GlassToaster title="Bharat Monitor" />
    </div>
  )
}
