import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AboutModal from './components/AboutModal'
import BharatAiDrawer from './components/BharatAiDrawer'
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

const Home = lazy(() => import('./pages/Home'))
const News = lazy(() => import('./pages/News'))
const GlobalEconomy = lazy(() => import('./pages/GlobalEconomy'))
const Weather = lazy(() => import('./pages/Weather'))
const Festivals = lazy(() => import('./pages/Festivals'))
const Education = lazy(() => import('./pages/Education'))
const Profile = lazy(() => import('./pages/Profile'))
const PlanSelect = lazy(() => import('./pages/PlanSelect'))

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } },
})

const HEADINGS = {
  '/': ['Your India, at a glance', 'News, regional updates and live telemetry in one considered view.'],
  '/news': ['The newsroom', 'Follow the stories shaping India. Explore by desk or state.'],
  '/economy': ['Markets & the economy', 'A broader perspective on indices, commodities, currencies and trends.'],
  '/weather': ['Weather, wherever you are', 'Local conditions, forecasts and bulletins across 36 states & UTs.'],
  '/festivals': ['Culture & celebrations', 'Discover the regional festivals and traditions across India.'],
  '/education': ['Your next chapter', 'Explore exams, results, scholarships and career pathways.'],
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

function AnimatedRoutes() {
  const location = useLocation()
  const [title, description] = HEADINGS[ALIASES[location.pathname] || location.pathname] || HEADINGS['/']

  useEffect(() => {
    document.title = `${title} · Bharat Monitor`
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, title])

  return (
    <div className={`${column} min-h-[calc(100dvh-4rem)]`}>
      <div className="bm-route-heading border-b border-rail">
        <div>
          <div className="bm-eyebrow">Bharat Monitor</div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>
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

  if (loading && !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-border border-t-foreground" />
          <span className="font-mono text-caption">Loading Bharat Monitor</span>
        </div>
      </div>
    )
  }

  if (!user) return <LandingPage />
  return <AppShell />
}

function AppShell() {
  const [aboutOpen, setAboutOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    const onOpenSettings = () => setSettingsOpen(true)
    window.addEventListener('bm-open-settings', onOpenSettings)
    return () => window.removeEventListener('bm-open-settings', onOpenSettings)
  }, [])

  if (user && !user.tierSetupDone) {
    return (
      <Suspense fallback={<div className="bm-welcome" role="status">Opening your plans…</div>}>
        <PlanSelect />
      </Suspense>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <a className="bm-skip-link" href="#main-content">
        Skip to content
      </a>
      <Header onOpenSettings={() => setSettingsOpen(true)} onOpenAbout={() => setAboutOpen(true)} />
      <RouteSyncLoader />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <AnimatedRoutes />
      </main>
      <SiteFooter onOpenSettings={() => setSettingsOpen(true)} onOpenAbout={() => setAboutOpen(true)} authenticated />
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <BharatAiDrawer />
      <GlassToaster title="Bharat Monitor" />
    </div>
  )
}

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [onboarded, setOnboarded] = useState(false)
  const { onboardingDone, theme } = useStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
  }, [theme])

  if (!loaded) return <Loader key="loader" onComplete={() => setLoaded(true)} />

  if (!onboardingDone && !onboarded) {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <Onboarding onDone={() => setOnboarded(true)} />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <GateKeeper />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
