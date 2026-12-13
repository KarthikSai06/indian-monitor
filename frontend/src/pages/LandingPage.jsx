import ScenePicker from '../components/ScenePicker'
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
import IndianCanvasBackdrop from '../components/IndianCanvasBackdrop'
import EditionLandscape from '../components/EditionLandscape'
import { useAuth } from '../context/auth-context'
import useStore from '../store/useStore'
import { FrameSection, SiteFooter } from '../site/chrome'
import { DESK_ROUTES } from '../site/frame-tokens'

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

const PRINTS = [
  { scene: '/', label: 'Lakes of Rajasthan' },
  { scene: '/economy', label: 'Mumbai skyline' },
  { scene: '/monsoon', label: 'Monsoon in the Ghats' },
  { scene: '/peaks', label: 'Himalayan foothills' },
  { scene: '/coast', label: 'Kerala backwaters' },
  { scene: '/education', label: 'Nalanda, Bihar' },
  { scene: '/temple', label: 'Temple towns of Tamil Nadu' },
  { scene: '/festivals', label: 'Festival of lights' },
]

function Panorama() {
  const [preview, setPreview] = useState('')
  const [index, setIndex] = useState(0)
  const { scene, label } = PRINTS[index]
  return (
    <figure className="edition-panorama">
      <EditionLandscape key={scene + preview} scene={scene} preview={preview} />
      <ScenePicker value={preview} onChange={setPreview} />
      <figcaption className="living-caption">
        <button type="button" aria-label="Previous landscape" onClick={() => setIndex((index + PRINTS.length - 1) % PRINTS.length)}>
          <svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>
        </button>
        <span aria-live="polite">{label}</span>
        <button type="button" aria-label="Next landscape" onClick={() => setIndex((index + 1) % PRINTS.length)}>
          <svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
        </button>
      </figcaption>
    </figure>
  )
}

export default function LandingPage() {
  const { login, signup, loginWithGoogle } = useAuth()
  const reduceMotion = useStore(state => state.reducedMotion === 'reduce')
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
    if (pill && !reduceMotion) return pullPage(pill, 'center')
  }, [reduceMotion])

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
    const instant = reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    accessRef.current?.scrollIntoView({ behavior: instant ? 'instant' : 'smooth', block: 'center' })
    const input = accessRef.current?.querySelector('input[type="email"]')
    window.setTimeout(() => input?.focus(), 420)
  }

  const openAccessSweep = async () => {
    const pill = slideRef.current?.querySelector('[role="slider"]')
    if (pill && !reduceMotion) {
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
    <div className="relative flex min-h-dvh flex-col text-foreground">
      <IndianCanvasBackdrop />
      <Header />
      <main className="relative z-10 flex-1">
        <section className="edition-hero">
          <Panorama />
          <div className="edition-intro">
            <div className="edition-label">भारत मॉनिटर</div>
            <h1 className="edition-title">India, through <br /><em>a clearer lens.</em></h1>
            <p>News, markets and weather from every state and union territory, in 16 languages.</p>
            <div ref={slideRef} className="edition-slide">
              <div data-sweep-keep="">
                <GlassSlideToConfirm
                  size="lg"
                  fill={false}
                  resetAfter={1600}
                  hint={!reduceMotion}
                  shimmer={!reduceMotion}
                  pendingLabel="Opening"
                  successLabel="Ready"
                  onConfirm={openAccessSweep}
                >
                  Slide to sign in
                </GlassSlideToConfirm>
              </div>
            </div>
          </div>
        </section>

        <FrameSection id="preview" inner="edition-preview">
          <div className="edition-samples">
            <div className="edition-sample">
              <EditionLandscape scene="/news" />
              <GlassCard tint={0.85} className="w-full max-w-sm rounded-3xl p-5">
                <div className="mb-4 text-sm font-medium">Your briefing</div>
                <p className="mb-5 text-xl font-medium leading-tight">
                  {preview === 'today' ? 'Headlines from your state and across India.' : 'The week in policy, markets and weather.'}
                </p>
                <GlassTabs aria-label="Preview period" value={preview} onValueChange={setPreview}
                  options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'This week' }]} />
              </GlassCard>
            </div>
            <div className="edition-sample">
              <EditionLandscape scene="/economy" />
              <GlassCard tint={0.85} className="w-full max-w-sm rounded-3xl p-5">
                <div className="text-sm font-medium">Markets · Sample data</div>
                <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
                  <NumberFlow value={activeAsset.val} locales="en-IN" />
                  <span className="ml-1.5 text-base">{activeAsset.unit}</span>
                </div>
                <p className="mb-4 text-sm">{activeAsset.sub}</p>
                <GlassTabs aria-label="Market benchmark" value={asset} onValueChange={setAsset}
                  options={[{ value: 'sensex', label: 'Sensex' }, { value: 'nifty', label: 'Nifty 50' }, { value: 'inr', label: 'USD/INR' }]} />
              </GlassCard>
            </div>
          </div>
          <div id="coverage">
            <div className="edition-label">Coverage</div>
            <h2 className="edition-title">Explore the desks</h2>
            {DESK_ROUTES.map((desk) => (
              <a key={desk.to} className="edition-desk" href="#access">
                <strong>{desk.label}</strong>
                <span>{desk.desc}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </FrameSection>

        {/* ── Access / Sign-in Inset Panel ── */}
        <FrameSection id="access" className="scroll-mt-16" inner="edition-access">
          <div
            ref={accessRef}
            className="py-12 md:py-20"
          >
            <div className="mx-auto grid max-w-[960px] gap-10 md:grid-cols-[1fr_1.1fr] md:items-start">
              <div className="flex flex-col gap-4">
                <p className="edition-label">Bharat Monitor</p>
                <h2 className="edition-title">
                  {mode === 'login' ? 'Welcome back.' : 'Create your monitor account.'}
                </h2>
                <p className="max-w-[38ch] text-body text-muted-foreground">
                  Sign in with Google or email to unlock the live incident map, personalized AI briefings, and regional news.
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

      <div className="relative z-10">
        <SiteFooter authenticated={false} />
      </div>
      <GlassToaster gather={!reduceMotion} title="Bharat Monitor" />
    </div>
  )
}
