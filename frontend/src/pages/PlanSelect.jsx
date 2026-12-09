import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassButton } from '../components/liquid-glass/glass-button'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useAuth } from '../context/auth-context'
import { Wordmark } from '../site/chrome'
import { column } from '../site/frame-tokens'
import { turnTheme } from '../site/theme'
import useStore from '../store/useStore'

const PROVIDERS = [
  {
    id: 'gemini',
    name: 'Gemini',
    placeholder: 'AIzaSy…',
    link: 'https://aistudio.google.com/app/apikey',
    linkLabel: 'Get free key ↗',
  },
  {
    id: 'groq',
    name: 'Groq',
    placeholder: 'gsk_…',
    link: 'https://console.groq.com/keys',
    linkLabel: 'Get free key ↗',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    placeholder: 'sk-or-v1-…',
    link: 'https://openrouter.ai/keys',
    linkLabel: 'Get free key ↗',
  },
]

export default function PlanSelect() {
  const { user, selectTier } = useAuth()
  const { theme, setTheme } = useStore()
  const isDark = theme === 'dark'
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [showKeyPanel, setShowKeyPanel] = useState(false)
  const [provider, setProvider] = useState('gemini')
  const [apiKey, setApiKey] = useState('')
  const [keyError, setKeyError] = useState('')

  const currentProvider = PROVIDERS.find((p) => p.id === provider)

  async function handleVipSelect() {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      await selectTier('vip')
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleNormalContinue() {
    if (!apiKey.trim()) {
      setKeyError('Please enter your API key to continue.')
      return
    }
    setKeyError('')
    setLoading(true)
    setError('')
    try {
      localStorage.setItem('ai_provider', provider)
      localStorage.setItem('ai_key', apiKey.trim())
      localStorage.setItem('ai_model', currentProvider?.defaultModel || '')
      localStorage.setItem('gemini_key', apiKey.trim())
      await selectTier('normal')
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className={column}>
        <header className="flex h-16 items-center justify-between border-b border-rail px-5 sm:px-8">
          <Wordmark />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            onClick={(e) => turnTheme(e, theme, setTheme)}
          >
            {isDark ? '☀' : '☾'}
          </Button>
        </header>

        <main className="px-5 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-4xl">
            <div className="mb-10 text-center">
              <div className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                Access Setup
              </div>
              <h1 className="mt-2 font-display text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.06] tracking-[-0.03em] text-foreground">
                Choose your workspace tier
              </h1>
              <p className="mx-auto mt-3 max-w-[48ch] text-body text-muted-foreground">
                Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}. Pick how AI intelligence
                is powered inside your Bharat Monitor feed.
              </p>
            </div>

            <div className="rounded-[28px] bg-stage p-5 sm:p-8">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 sm:p-7">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-display text-2xl font-medium text-foreground">
                        Normal
                      </span>
                      <Badge variant="outline" size="sm">
                        BYO Key
                      </Badge>
                    </div>

                    <div className="font-display text-4xl font-medium tracking-tight text-foreground">
                      ₹0{' '}
                      <span className="font-sans text-body-sm font-normal text-muted-foreground">
                        / month
                      </span>
                    </div>
                    <p className="mt-1 text-caption text-muted-foreground">
                      Connect Gemini, Groq, or OpenRouter in your browser
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-body-sm text-muted-foreground">
                      <li>Live news across 40+ national &amp; state sources</li>
                      <li>Real-time weather, markets &amp; cricket telemetry</li>
                      <li>Browser-local API key AI insights (zero key uploads)</li>
                      <li>Multi-language translation across Indian languages</li>
                    </ul>

                    {showKeyPanel ? (
                      <div className="mt-6 space-y-3 border-t border-border pt-5">
                        <div className="font-mono text-micro uppercase tracking-[0.06em] text-muted-foreground">
                          Select AI Provider
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {PROVIDERS.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setProvider(p.id)
                                setApiKey('')
                                setKeyError('')
                              }}
                              className={`rounded-xl border px-3 py-2 font-mono text-micro font-medium transition-colors ${
                                provider === p.id
                                  ? 'border-foreground bg-foreground text-background'
                                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {p.name}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="font-mono text-micro text-muted-foreground">
                            API Key
                          </span>
                          <a
                            href={currentProvider?.link}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-micro text-foreground underline underline-offset-4"
                          >
                            {currentProvider?.linkLabel}
                          </a>
                        </div>

                        <input
                          type="password"
                          placeholder={currentProvider?.placeholder}
                          value={apiKey}
                          onChange={(e) => {
                            setApiKey(e.target.value)
                            setKeyError('')
                          }}
                          className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-body-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                        />
                        {keyError ? (
                          <p className="font-mono text-micro text-red-600 dark:text-red-400">
                            {keyError}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-6 pt-2">
                    {!showKeyPanel ? (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setShowKeyPanel(true)}
                      >
                        Continue with Normal
                      </Button>
                    ) : (
                      <GlassButton
                        material="tinted"
                        className="w-full"
                        onClick={handleNormalContinue}
                        disabled={loading || !apiKey.trim()}
                      >
                        {loading ? 'Saving…' : 'Save Key & Enter'}
                      </GlassButton>
                    )}
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-foreground/25 bg-surface p-6 sm:p-7">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-display text-2xl font-medium text-foreground">VIP</span>
                      <Badge variant="new" size="sm">
                        Ollama Managed
                      </Badge>
                    </div>

                    <div className="font-display text-4xl font-medium tracking-tight text-foreground">
                      Admin{' '}
                      <span className="font-sans text-body-sm font-normal text-muted-foreground">
                        access
                      </span>
                    </div>
                    <p className="mt-1 text-caption text-muted-foreground">
                      Automatic local Ollama briefings with zero API key setup
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-body-sm text-muted-foreground">
                      <li>Automatic category briefings every 30 minutes</li>
                      <li>AI-detected sentiment tags across 8 desks</li>
                      <li>Realtime hashtag extraction &amp; incident summaries</li>
                      <li>Full access to all desks, maps &amp; telemetry</li>
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    <GlassButton
                      material="tinted"
                      className="w-full"
                      onClick={handleVipSelect}
                      disabled={loading}
                    >
                      {loading ? 'Entering…' : 'Enter as VIP →'}
                    </GlassButton>
                  </div>
                </div>
              </div>
            </div>

            {error ? (
              <p className="mt-5 text-center font-mono text-caption text-red-600 dark:text-red-400">
                {error}
              </p>
            ) : null}

            <p className="mt-6 text-center font-mono text-micro text-muted-foreground">
              You can update your plan or provider credentials anytime from Settings or Profile.
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
