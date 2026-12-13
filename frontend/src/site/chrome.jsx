import { Link } from 'react-router-dom'
import { AshokaChakraMotif, KhadiTricolorBar, TricolorTriad } from '@/components/IndianMotifs'
import { Badge } from '@/components/ui/badge'
import { DESK_ROUTES, column } from './frame-tokens'

export function Wordmark({ className = '' }) {
  return (
    <span className={'edition-wordmark ' + className}>
      <LogoMark />
      <span>Bharat<strong>Monitor</strong></span>
    </span>
  )
}

export function LogoMark({ className = 'size-9', style }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className} style={style}>
      <g stroke="var(--saffron)" strokeWidth="1.9" strokeLinecap="round">
        {Array.from({ length: 11 }, (_,i) => <path key={i} transform={'rotate(' + (i-5)*16 + ' 18 20)'} d="M18 5v4" />)}
      </g>
      <path d="M10 20a8 8 0 1 1 16 0Z" fill="var(--saffron)"/>
      <path d="M3 22h30M7 26h22M12 30h12" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"/>
    </svg>
  )
}

export function Logo({ className = 'h-11 w-auto', style }) {
  return (
    <span className={`inline-flex items-center gap-3 text-foreground ${className}`} style={style}>
      <Wordmark />
    </span>
  )
}

export function Rivets() {
  return null
}

export function FrameSection({ children, id, className = '', inner = '' }) {
  return (
    <section id={id} className={`border-t border-rail ${className}`}>
      <div className={`${column} ${inner}`}>
        {children}
      </div>
    </section>
  )
}

export function Stage({ children, className = '' }) {
  return <div className={`relative flex items-center justify-center bg-stage ${className}`}>{children}</div>
}

export function SiteFooter({ onOpenSettings, onOpenAbout, authenticated = true }) {
  const head = 'pb-3 text-caption font-medium text-foreground'
  const link = 'text-ui text-muted-foreground transition-colors duration-150 hover:text-foreground'
  return (
    <footer className="relative w-full overflow-hidden border-t border-rail">
      <KhadiTricolorBar />
      <AshokaChakraMotif className="pointer-events-none absolute -right-16 -bottom-16 size-64 text-foreground opacity-[0.035] dark:opacity-[0.045]" />
      <div className={`${column} relative grid grid-cols-2 gap-10 px-6 pt-14 pb-10 sm:px-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]`}>
        <Rivets />
        <div className="col-span-2 flex flex-col items-start gap-4 lg:col-span-1">
          <Link to="/" aria-label="Bharat Monitor home" className="flex items-center text-foreground">
            <Logo />
          </Link>
          <p className="max-w-[30ch] text-ui leading-relaxed text-muted-foreground">
            Real-time intelligence across Indian news, markets, weather, culture, and education in 16 languages.
          </p>
          <Badge size="lg" className="h-7 gap-2 pr-3 pl-2.5 text-caption">
            <TricolorTriad />
            <span className="font-mono">IST</span>
            <span aria-hidden className="text-faint">·</span>
            <span>भारत · 36 States &amp; UTs</span>
          </Badge>
        </div>

        <nav aria-label="Desks" className="flex flex-col gap-2">
          <p className={head}>Desks</p>
          {DESK_ROUTES.slice(0, 4).map((r) =>
            authenticated ? (
              <Link key={r.to} to={r.to} className={link}>
                {r.label}
              </Link>
            ) : (
              <a key={r.to} href="#access" className={link}>
                {r.label}
              </a>
            ),
          )}
        </nav>

        <nav aria-label="More coverage" className="flex flex-col gap-2">
          <p className={head}>Coverage</p>
          {DESK_ROUTES.slice(4).map((r) =>
            authenticated ? (
              <Link key={r.to} to={r.to} className={link}>
                {r.label}
              </Link>
            ) : (
              <a key={r.to} href="#access" className={link}>
                {r.label}
              </a>
            ),
          )}
          {authenticated && (
            <Link to="/profile" className={link}>
              Your profile
            </Link>
          )}
        </nav>

        <div className="flex flex-col gap-2">
          <p className={head}>Tools</p>
          {onOpenSettings && (
            <button type="button" title="API Settings" onClick={onOpenSettings} className={`${link} w-fit cursor-pointer text-left`}>
              API Settings
            </button>
          )}
          {onOpenAbout && (
            <button type="button" title="About Bharat Monitor" onClick={onOpenAbout} className={`${link} w-fit cursor-pointer text-left`}>
              About Bharat Monitor
            </button>
          )}
          {!authenticated && (
            <a href="#access" className={link}>
              Sign in / Create account
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-rail">
        <div className={`${column} flex flex-wrap items-center justify-between gap-3 px-6 py-5 text-caption text-faint sm:px-10`}>
          <Rivets />
          <p>Bharat Monitor · भारत मॉनिटर — India, in perspective.</p>
          <a className="hover:text-foreground" href="#root">Back to top ↑</a>
        </div>
      </div>
    </footer>
  )
}
