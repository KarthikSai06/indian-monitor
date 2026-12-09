import { HugeiconsIcon } from '@hugeicons/react'
import { MenuIcon, MoonStarIcon, Sun01Icon, XIcon } from '@hugeicons/core-free-icons'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { navigationMenuTriggerStyle } from '@/components/ui/nav-styles'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useAuth } from '@/context/auth-context'
import { cn } from '@/lib/utils'
import { Rivets, Wordmark } from '@/site/chrome'
import { DESK_ROUTES, column } from '@/site/frame-tokens'
import { turnTheme, warmTheme } from '@/site/theme'
import useStore from '@/store/useStore'
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator, GlassDropdownMenuTrigger } from '../liquid-glass/glass-dropdown-menu'
import GlobalSearchModal from '../GlobalSearchModal'
import LanguageSwitcher from '../ui/LanguageSwitcher'

export function Brand({ to = '/' }) {
  return (
    <Link to={to} aria-label="Bharat Monitor home" className="flex shrink-0 items-center text-foreground">
      <Wordmark />
    </Link>
  )
}

export function ThemeButton() {
  const { theme } = useStore()
  const dark = theme === 'dark'
  return (
    <Button
      variant="ghost"
      size="icon"
      onPointerEnter={warmTheme}
      onFocus={warmTheme}
      onClick={(event) => turnTheme(dark ? 'light' : 'dark', event.currentTarget)}
      aria-label={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <HugeiconsIcon icon={Sun01Icon} className="dark:hidden" />
      <HugeiconsIcon icon={MoonStarIcon} className="hidden dark:block" />
    </Button>
  )
}

const item = 'group flex rounded-lg transition-colors duration-100 hover:bg-muted hover:duration-0'

function DesksPanel({ onOpenSettings, onOpenAbout, authenticated }) {
  return (
    <div className="flex w-[min(520px,calc(100vw-2rem))] flex-col gap-1 p-2">
      <ul className="flex flex-col gap-0.5">
        {DESK_ROUTES.map((r) => (
          <li key={r.to}>
            <NavigationMenuLink asChild>
              {authenticated ? (
                <Link to={r.to} className={`${item} flex-col gap-1 px-3 py-2.5`}>
                  <span className="text-ui leading-none font-medium text-foreground">{r.label}</span>
                  <span className="text-ui leading-snug text-muted-foreground">{r.desc}</span>
                </Link>
              ) : (
                <a href="#access" className={`${item} flex-col gap-1 px-3 py-2.5`}>
                  <span className="text-ui leading-none font-medium text-foreground">{r.label}</span>
                  <span className="text-ui leading-snug text-muted-foreground">{r.desc}</span>
                </a>
              )}
            </NavigationMenuLink>
          </li>
        ))}
      </ul>
      {(onOpenSettings || onOpenAbout) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 pt-2.5 pb-1.5">
          {onOpenSettings && (
            <button type="button" onClick={onOpenSettings} className="cursor-pointer font-mono text-caption text-muted-foreground hover:text-foreground">
              API Settings
            </button>
          )}
          {onOpenAbout && (
            <button type="button" onClick={onOpenAbout} className="cursor-pointer font-mono text-caption text-muted-foreground hover:text-foreground">
              About Bharat Monitor
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Dock({ section, onOpenSettings, onOpenAbout, authenticated }) {
  const [value, setValue] = useState('')
  const [hl, setHl] = useState(null)
  const [pointerIn, setPointerIn] = useState(false)
  const [focusIn, setFocusIn] = useState(false)
  const triggers = useRef({})

  const shown = !!hl && (pointerIn || focusIn || value !== '')
  const shownRef = useRef(shown)

  useEffect(() => {
    shownRef.current = shown
  }, [shown])

  const moveTo = useCallback((el) => {
    if (el) setHl({ x: el.offsetLeft, w: el.offsetWidth, instant: !shownRef.current })
  }, [])

  const follow = {
    onPointerEnter: (e) => {
      if (e.pointerType === 'mouse') moveTo(e.currentTarget)
    },
    onFocus: (e) => moveTo(e.currentTarget),
  }

  return (
    <NavigationMenu
      aria-label="Primary"
      value={value}
      onValueChange={(v) => {
        setValue(v)
        if (v) moveTo(triggers.current.desks)
      }}
      delayDuration={80}
      onFocus={() => setFocusIn(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocusIn(false)
      }}
    >
      <NavigationMenuList
        onPointerEnter={() => setPointerIn(true)}
        onPointerLeave={() => setPointerIn(false)}
        className="rounded-full border border-border bg-surface/70 p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <li
          aria-hidden
          role="presentation"
          className={cn(
            'pointer-events-none absolute inset-y-1 left-0 rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border)] motion-reduce:transition-opacity',
            hl?.instant ? 'transition-opacity duration-150' : 'transition-[translate,width,opacity] duration-[220ms,220ms,150ms] ease-(--ease-drawer)',
          )}
          style={{ translate: `${hl?.x ?? 0}px 0`, width: hl?.w ?? 0, opacity: shown ? 1 : 0 }}
        />

        <NavigationMenuItem value="desks">
          <NavigationMenuTrigger
            ref={(el) => {
              triggers.current.desks = el
            }}
            {...follow}
            aria-current={section === 'desks' ? 'true' : undefined}
            className={cn(section === 'desks' && 'font-medium text-foreground')}
          >
            Desks
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <DesksPanel onOpenSettings={onOpenSettings} onOpenAbout={onOpenAbout} authenticated={authenticated} />
          </NavigationMenuContent>
        </NavigationMenuItem>

        {authenticated ? (
          <>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link to="/news" {...follow} className={cn(navigationMenuTriggerStyle(), section === '/news' && 'font-medium text-foreground')}>
                  News
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link to="/economy" {...follow} className={cn(navigationMenuTriggerStyle(), section === '/economy' && 'font-medium text-foreground')}>
                  Economy
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link to="/weather" {...follow} className={cn(navigationMenuTriggerStyle(), section === '/weather' && 'font-medium text-foreground')}>
                  Weather
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem className="max-lg:hidden">
              <NavigationMenuLink asChild>
                <Link to="/festivals" {...follow} className={cn(navigationMenuTriggerStyle(), section === '/festivals' && 'font-medium text-foreground')}>
                  Festivals
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem className="max-xl:hidden">
              <NavigationMenuLink asChild>
                <Link to="/education" {...follow} className={cn(navigationMenuTriggerStyle(), section === '/education' && 'font-medium text-foreground')}>
                  Education
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </>
        ) : (
          <>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <a href="#preview" {...follow} className={navigationMenuTriggerStyle()}>
                  Preview
                </a>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <a href="#coverage" {...follow} className={navigationMenuTriggerStyle()}>
                  Coverage
                </a>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem className="max-lg:hidden">
              <NavigationMenuLink asChild>
                <a href="#access" {...follow} className={navigationMenuTriggerStyle()}>
                  Sign in
                </a>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </>
        )}
      </NavigationMenuList>
    </NavigationMenu>
  )
}

function MobileMenu({ onOpenSettings, onOpenAbout, onOpenSearch, authenticated }) {
  const [open, setOpen] = useState(false)
  const closeRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 48rem)')
    const close = () => mq.matches && setOpen(false)
    mq.addEventListener('change', close)
    return () => mq.removeEventListener('change', close)
  }, [])

  const row =
    'flex h-11 items-center justify-between gap-3 rounded-lg px-3 text-body text-foreground transition-colors duration-150 hover:bg-muted'
  const group = 'px-3 pb-2 text-caption font-medium text-muted-foreground'

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Menu" className="md:hidden">
          <HugeiconsIcon icon={MenuIcon} />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        overlay={false}
        aria-describedby={undefined}
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          closeRef.current?.focus()
        }}
        className="bottom-0 border-b-0 md:hidden"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="border-b border-rail">
          <div className={`${column} flex h-16 items-center gap-4 px-4 sm:px-6`}>
            <Rivets at={['bl', 'br']} />
            <SheetClose asChild>
              <Link to="/" aria-label="Bharat Monitor home" className="flex items-center text-foreground">
                <Wordmark />
              </Link>
            </SheetClose>
            <div className="ml-auto flex items-center gap-2">
              <ThemeButton />
              <SheetClose asChild>
                <Button ref={closeRef} variant="ghost" size="icon" aria-label="Close">
                  <HugeiconsIcon icon={XIcon} />
                </Button>
              </SheetClose>
            </div>
          </div>
        </div>
        <div className={`${column} min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-6 pb-10`}>
          <nav aria-label="Primary" className="flex flex-col gap-7">
            <div className="flex flex-col">
              <p className={group}>Desks</p>
              {DESK_ROUTES.map((r) => (
                <SheetClose key={r.to} asChild>
                  {authenticated ? (
                    <Link to={r.to} className={row}>
                      {r.label}
                    </Link>
                  ) : (
                    <a href="#access" className={row}>
                      {r.label}
                    </a>
                  )}
                </SheetClose>
              ))}
              {authenticated && (
                <SheetClose asChild>
                  <Link to="/profile" className={row}>
                    Your profile
                  </Link>
                </SheetClose>
              )}
            </div>
            <div className="flex flex-col gap-3 px-3">
              <p className="text-caption font-medium text-muted-foreground">Language</p>
              <LanguageSwitcher className="!w-full" />
            </div>
            {(onOpenSettings || onOpenAbout || (authenticated && onOpenSearch)) && (
              <div className="flex flex-col">
                <p className={group}>Tools</p>
                {authenticated && onOpenSearch && (
                  <SheetClose asChild>
                    <button type="button" onClick={onOpenSearch} className={`${row} w-full cursor-pointer text-left`}>
                      Search &amp; Saved
                    </button>
                  </SheetClose>
                )}
                {onOpenSettings && (
                  <SheetClose asChild>
                    <button type="button" onClick={onOpenSettings} className={`${row} w-full cursor-pointer text-left`}>
                      API Settings
                    </button>
                  </SheetClose>
                )}
                {onOpenAbout && (
                  <SheetClose asChild>
                    <button type="button" onClick={onOpenAbout} className={`${row} w-full cursor-pointer text-left`}>
                      About Bharat Monitor
                    </button>
                  </SheetClose>
                )}
              </div>
            )}
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function Header({ onOpenSettings, onOpenAbout, transparentOverHero = false }) {
  const { user, logout } = useAuth()
  const { bookmarks } = useStore()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [searchModal, setSearchModal] = useState({ open: false, tab: 'search' })

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!user) return
      if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'k') {
        e.preventDefault()
        setSearchModal((prev) => ({ open: !prev.open, tab: 'search' }))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [user])
  const aliases = { '/markets': '/economy', '/live': '/news', '/entertainment': '/news', '/current-affairs': '/news' }
  const normalized = aliases[pathname] || pathname
  const section = ['/news', '/economy', '/weather', '/festivals', '/education'].includes(normalized) ? normalized : 'desks'

  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const solid = scrolled || !transparentOverHero

  const initials =
    user?.name
      ?.split(' ')
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'BM'

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-rail">
      <div
        aria-hidden
        className={`absolute inset-0 -z-10 transition-[background-color] duration-200 ${
          solid ? 'bg-background/80 backdrop-blur-xl backdrop-saturate-150' : 'bg-transparent'
        }`}
      />
      <div className={`${column} flex h-16 items-center gap-4 px-4 sm:gap-6 sm:px-6`}>
        <Rivets at={['bl', 'br']} />
        <Brand />
        <div className="absolute left-1/2 hidden w-max -translate-x-1/2 md:block">
          <Dock section={section} onOpenSettings={onOpenSettings} onOpenAbout={onOpenAbout} authenticated={!!user} />
        </div>
        <div className="ml-auto flex items-center gap-2">
          {user && (
            <>
              <button
                type="button"
                onClick={() => setSearchModal({ open: true, tab: 'search' })}
                aria-label="Global search (Ctrl+K)"
                className="hidden h-8 items-center gap-2 rounded-full border border-border bg-surface/80 px-3 text-caption text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground sm:inline-flex"
              >
                <span>Search</span>
                <kbd className="font-mono text-[10px] opacity-70">⌘K</kbd>
              </button>
              <button
                type="button"
                onClick={() => setSearchModal({ open: true, tab: 'saved' })}
                aria-label={`Saved items (${bookmarks.length})`}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-surface/80 px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <span>Saved</span>
                <span className="text-foreground">{bookmarks.length}</span>
              </button>
            </>
          )}
          <div className="hidden sm:block">
            <LanguageSwitcher className="!w-32" />
          </div>
          <ThemeButton />
          {user && (
            <GlassDropdownMenu>
              <GlassDropdownMenuTrigger aria-label={`Account: ${user?.name || 'Profile'}`} id="header-user-btn" className="w-10 !px-0">
                {initials}
              </GlassDropdownMenuTrigger>
              <GlassDropdownMenuContent align="end">
                <GlassDropdownMenuItem onSelect={() => navigate('/profile')}>Your profile</GlassDropdownMenuItem>
                {onOpenSettings && <GlassDropdownMenuItem onSelect={onOpenSettings}>API Settings</GlassDropdownMenuItem>}
                {onOpenAbout && <GlassDropdownMenuItem onSelect={onOpenAbout}>About Bharat Monitor</GlassDropdownMenuItem>}
                <GlassDropdownMenuSeparator />
                <GlassDropdownMenuItem
                  destructive
                  onSelect={async () => {
                    await logout()
                    navigate('/')
                  }}
                >
                  Sign out
                </GlassDropdownMenuItem>
              </GlassDropdownMenuContent>
            </GlassDropdownMenu>
          )}
          <MobileMenu
            onOpenSettings={onOpenSettings}
            onOpenAbout={onOpenAbout}
            onOpenSearch={() => setSearchModal({ open: true, tab: 'search' })}
            authenticated={!!user}
          />
        </div>
      </div>
      </header>
      {user && (
        <GlobalSearchModal
          open={searchModal.open}
          initialTab={searchModal.tab}
          onClose={() => setSearchModal((prev) => ({ ...prev, open: false }))}
        />
      )}
    </>
  )
}
