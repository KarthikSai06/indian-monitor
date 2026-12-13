import useEditionEffects from './site/useEditionEffects'
import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AboutModal from './components/AboutModal'
import BharatAiDrawer from './components/BharatAiDrawer'
import GlobalMiniPlayer from './components/GlobalMiniPlayer'
import IndianCanvasBackdrop from './components/IndianCanvasBackdrop'
import EditionLandscape from './components/EditionLandscape'
import Header from './components/layout/Header'
import { GlassToaster } from './components/liquid-glass/glass-toast'
import Loader from './components/Loader'
import Onboarding from './components/Onboarding'
import { RouteSuspenseFallback, RouteSyncLoader } from './components/RouteSyncLoader'
import SettingsModal from './components/SettingsModal'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/auth-context'
import LandingPage from './pages/LandingPage'
import { SiteFooter } from './site/chrome'
import { column } from './site/frame-tokens'
import useStore from './store/useStore'

const loadHome = () => import('./pages/Home')
const loadNews = () => import('./pages/News')
const loadGlobalEconomy = () => import('./pages/GlobalEconomy')
const loadWeather = () => import('./pages/Weather')
const loadFestivals = () => import('./pages/Festivals')
const loadEducation = () => import('./pages/Education')
const loadProfile = () => import('./pages/Profile')
const loadPlanSelect = () => import('./pages/PlanSelect')

const Home = lazy(loadHome)
const News = lazy(loadNews)
const GlobalEconomy = lazy(loadGlobalEconomy)
const Weather = lazy(loadWeather)
const Festivals = lazy(loadFestivals)
const Education = lazy(loadEducation)
const Profile = lazy(loadProfile)
const PlanSelect = lazy(loadPlanSelect)

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } },
})

const HEADINGS = {
  '/': ['Your India, at a glance', 'News, markets and weather from across India.'],
  '/news': ['The newsroom', 'Follow the stories shaping India. Explore by desk or state.'],
  '/economy': ['Markets & the economy', 'Track indices, commodities, currencies and global markets.'],
  '/weather': ['Weather across India', 'Local conditions, forecasts and bulletins across 36 states & UTs.'],
  '/festivals': ['Culture & celebrations', 'Discover the regional festivals and traditions across India.'],
  '/education': ['Education & careers', 'Explore exams, results, scholarships and career pathways.'],
  '/profile': ['Your account', 'Manage your profile, preferences and access.'],
}

const ALIASES = {
  '/markets': '/economy',
  '/live': '/news',
  '/entertainment': '/news',
  '/current-affairs': '/news',
  '/map': '/',
  '/ai': '/',
  '/webcams': '/',
}

function ScrollComfortDock({ reducedMotion }) {
  const barRef = useRef(null)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    let raf = 0
    const sync = () => {
      raf = 0
      const scrollY = window.scrollY || window.pageYOffset || 0
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const pct = Math.min(1, Math.max(0, scrollY / maxScroll))
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct.toFixed(4)})`
        barRef.current.style.opacity = pct > 0.015 ? '1' : '0'
      }
      setShowTop((prev) => {
        const next = scrollY > 420
        return prev === next ? prev : next
      })
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div
        aria-hidden="true"
        ref={barRef}
        className="pointer-events-none fixed top-0 right-0 left-0 z-[1190] h-[2px] origin-left opacity-0 transition-opacity duration-200"
        style={{
          transform: 'scaleX(0)',
          background: 'linear-gradient(90deg, #FF9933 0%, var(--foreground) 50%, #138808 100%)',
        }}
      />
      <button
        type="button"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: reducedMotion === 'reduce' ? 'auto' : 'smooth',
          })
        }
        aria-label="Scroll back to top"
        title="Back to top"
        tabIndex={showTop ? 0 : -1}
        aria-hidden={!showTop}
        className={`press fixed bottom-20 left-5 z-40 inline-flex h-9 items-center gap-1.5 rounded-full border border-border-strong bg-surface/90 px-3 font-mono text-[11px] font-medium text-foreground shadow-md backdrop-blur-xl transition-all duration-200 hover:border-foreground/40 sm:bottom-6 ${
          showTop ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <span aria-hidden="true">↑</span>
        <span>Top</span>
      </button>
    </>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  const desk = ALIASES[location.pathname] || (HEADINGS[location.pathname] ? location.pathname : '/')
  const homeState = useStore(state => state.homeState)
  const [title, description] = HEADINGS[desk] || HEADINGS['/']

  useEffect(() => {
    document.title = `${title} · Bharat Monitor`
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, title])

  return (
    <div className={`${column} min-h-[calc(100dvh-4rem)]`}>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {title} — {description}
      </div>
      {!['/', '/festivals', '/weather'].includes(desk) && (
        <div className="edition-mast" key={desk}>
          <EditionLandscape scene={desk} region={desk === '/profile' ? homeState : undefined} format="strip" />
          <div className="edition-heading">
            <h1 className="edition-title">{title}</h1>
            <p>{desk === '/profile' ? homeState + ' edition · ' : ''}{description}</p>
          </div>
        </div>
      )}
      <Suspense fallback={<RouteSuspenseFallback />}>
        <div key={location.pathname} className="bm-page-enter">
          <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/news" element={<News />} />
          <Route path="/economy" element={<GlobalEconomy />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/festivals" element={<Festivals />} />
          <Route path="/map" element={<Home />} />
          <Route path="/live" element={<News />} />
          <Route path="/ai" element={<Home />} />
          <Route path="/webcams" element={<Home />} />
          <Route path="/markets" element={<GlobalEconomy />} />
          <Route path="/entertainment" element={<News />} />
          <Route path="/current-affairs" element={<News />} />
          <Route path="/education" element={<Education />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Home />} />
          </Routes>
        </div>
      </Suspense>
    </div>
  )
}

function GateKeeper() {
  const { user, loading } = useAuth()
  const onboardingDone = useStore(state => state.onboardingDone)

  if (loading && !user) {
    return (
      <RouteSuspenseFallback />
    )
  }

  if (!user) return <LandingPage />
  if (!onboardingDone) return <Onboarding />
  return <AppShell />
}

function AppShell() {
  const [aboutOpen, setAboutOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { user } = useAuth()
  const { reducedMotion } = useStore()

  useEffect(() => {
    const onOpenSettings = () => setSettingsOpen(true)
    window.addEventListener('bm-open-settings', onOpenSettings)
    // Prefetch all route chunks in idle time so tab switches render instantly
    const warmChunks = () => {
      loadNews()
      loadGlobalEconomy()
      loadWeather()
      loadFestivals()
      loadEducation()
      loadProfile()
    }
    const idleId =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(warmChunks, { timeout: 1800 })
        : window.setTimeout(warmChunks, 900)
    return () => {
      window.removeEventListener('bm-open-settings', onOpenSettings)
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId)
      else clearTimeout(idleId)
    }
  }, [])

  if (user && !user.tierSetupDone) {
    return (
      <Suspense fallback={<RouteSuspenseFallback />}>
        <PlanSelect />
      </Suspense>
    )
  }

  return (
    <div className="relative flex min-h-dvh flex-col text-foreground">
      <IndianCanvasBackdrop />
      <a className="bm-skip-link" href="#main-content">
        Skip to content
      </a>
      <Header onOpenSettings={() => setSettingsOpen(true)} onOpenAbout={() => setAboutOpen(true)} />
      <ScrollComfortDock reducedMotion={reducedMotion} />
      <RouteSyncLoader />
      <main id="main-content" className="relative z-10 flex-1" tabIndex={-1}>
        <AnimatedRoutes />
      </main>
      <div className="relative z-10">
        <SiteFooter onOpenSettings={() => setSettingsOpen(true)} onOpenAbout={() => setAboutOpen(true)} authenticated />
      </div>
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <GlobalMiniPlayer />
      <BharatAiDrawer />
      <GlassToaster gather={reducedMotion !== 'reduce'} title="Bharat Monitor" />
    </div>
  )
}

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const { theme, textSize, highContrast, reducedMotion } = useStore()
  useEditionEffects(reducedMotion === 'reduce')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
    document.documentElement.setAttribute('data-text', textSize || 'default')
    document.documentElement.setAttribute('data-contrast', highContrast ? 'high' : 'normal')
    document.documentElement.setAttribute('data-motion', reducedMotion || 'system')
  }, [theme, textSize, highContrast, reducedMotion])

  if (!loaded) return <Loader key="loader" onComplete={() => setLoaded(true)} />


  return (
    <MotionConfig reducedMotion={reducedMotion === 'reduce' ? 'always' : 'user'}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <GateKeeper />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </MotionConfig>
  )
}
