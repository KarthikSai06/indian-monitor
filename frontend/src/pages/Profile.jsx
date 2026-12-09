import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassButton } from '../components/liquid-glass/glass-button'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useAuth } from '../context/auth-context'

export default function Profile() {
  const { user, logout, updateProfile, changePassword } = useAuth()
  const navigate = useNavigate()

  const [editingName, setEditingName] = useState(false)
  const [newName, setNewName] = useState(user?.name || '')
  const [showPwSection, setShowPwSection] = useState(false)
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/', { replace: true })
    }
  }, [user, navigate])

  useEffect(() => {
    if (!msg.text) return
    const t = setTimeout(() => setMsg({ text: '', type: '' }), 4000)
    return () => clearTimeout(t)
  }, [msg])

  if (!user) return null

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  const handleSaveName = async () => {
    if (!newName.trim() || newName === user.name) {
      setEditingName(false)
      return
    }
    setSaving(true)
    try {
      await updateProfile({ name: newName.trim() })
      setMsg({ text: 'Display name updated.', type: 'success' })
      setEditingName(false)
    } catch (err) {
      setMsg({ text: err.message, type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleChangePw = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await changePassword(currentPw, newPw)
      setMsg({ text: 'Password updated.', type: 'success' })
      setShowPwSection(false)
      setCurrentPw('')
      setNewPw('')
    } catch (err) {
      setMsg({ text: err.message, type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const getInitials = (name) =>
    name
      ?.split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || '?'

  const providerLabel = {
    local: 'Email & Password',
    google: 'Google Account',
  }

  return (
    <div className="page">
      <div className="mx-auto max-w-xl space-y-5">
        {msg.text ? (
          <div
            className={`rounded-xl border px-4 py-2.5 text-center font-mono text-caption ${
              msg.type === 'error'
                ? 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400'
                : 'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400'
            }`}
          >
            {msg.text}
          </div>
        ) : null}

        <div className="overflow-hidden rounded-[24px] border border-border bg-surface p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-border pb-6">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-stage font-display text-xl font-medium text-foreground">
              {user.avatar ? (
                <img src={user.avatar} alt="" className="size-full object-cover" />
              ) : (
                getInitials(user.name)
              )}
            </div>

            <div className="min-w-0 flex-1">
              {editingName ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                    className="h-9 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-body-sm text-foreground focus:border-foreground focus:outline-none sm:max-w-[220px]"
                    autoFocus
                  />
                  <Button size="sm" onClick={handleSaveName} disabled={saving}>
                    {saving ? 'Saving…' : 'Save'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingName(false)
                      setNewName(user.name)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl font-medium tracking-tight text-foreground">
                      {user.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingName(true)}
                      className="font-mono text-micro text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      title="Edit name"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="mt-0.5 text-body-sm text-muted-foreground">{user.email}</p>
                  <div className="mt-2">
                    <Badge variant={user.tier === 'vip' ? 'new' : 'outline'} size="sm">
                      {user.tier === 'vip' ? 'VIP Member' : 'Standard Member'}
                    </Badge>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="mb-3 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                Account Details
              </div>
              <div className="divide-y divide-border rounded-2xl border border-border bg-background/60 px-4">
                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="font-mono text-caption text-muted-foreground">Email</span>
                  <span className="truncate text-body-sm font-medium text-foreground">
                    {user.email}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="font-mono text-caption text-muted-foreground">Method</span>
                  <span className="text-body-sm font-medium text-foreground">
                    {providerLabel[user.provider] || user.provider || 'Email & Password'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="font-mono text-caption text-muted-foreground">Member Since</span>
                  <span className="font-mono text-caption text-foreground tabular-nums">
                    {user.createdAt && !Number.isNaN(new Date(user.createdAt).getTime())
                      ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'Active'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="font-mono text-caption text-muted-foreground">Last Login</span>
                  <span className="font-mono text-caption text-foreground tabular-nums">
                    {user.lastLogin && !Number.isNaN(new Date(user.lastLogin).getTime())
                      ? new Date(user.lastLogin).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Active session'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-3 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                Membership
              </div>
              {user.tier === 'vip' ? (
                <div className="rounded-2xl border border-border bg-stage p-5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="font-display text-lg font-medium text-foreground">
                      VIP Plan
                    </span>
                    <Badge variant="new" size="sm">
                      Active
                    </Badge>
                  </div>
                  <ul className="space-y-1.5 text-caption text-muted-foreground">
                    <li>Local Ollama briefings refreshed every 30 minutes</li>
                    <li>Sentiment analysis across 8 editorial desks</li>
                    <li>Live topic digests with zero external API keys</li>
                  </ul>
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-stage p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-display text-lg font-medium text-foreground">
                      Standard Plan
                    </span>
                    <Badge variant="outline" size="sm">
                      Free
                    </Badge>
                  </div>
                  <p className="mb-4 text-caption leading-relaxed text-muted-foreground">
                    Configure your own Gemini, Groq, or OpenRouter key in Settings, or request VIP
                    access for managed Ollama briefings.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      window.open('mailto:admin@bharatmonitor.in?subject=VIP Access Request', '_blank')
                    }
                  >
                    Request VIP access →
                  </Button>
                </div>
              )}
            </div>

            {user.provider === 'local' ? (
              <div>
                <div className="mb-3 font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Security
                </div>
                {!showPwSection ? (
                  <Button variant="outline" size="sm" onClick={() => setShowPwSection(true)}>
                    Change password
                  </Button>
                ) : (
                  <form onSubmit={handleChangePw} className="space-y-3">
                    <input
                      type="password"
                      placeholder="Current password"
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      required
                      className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-body-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                    />
                    <input
                      type="password"
                      placeholder="New password (min 6 characters)"
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      required
                      minLength={6}
                      className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-body-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" disabled={saving}>
                        {saving ? 'Updating…' : 'Update password'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowPwSection(false)
                          setCurrentPw('')
                          setNewPw('')
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            ) : null}
          </div>
        </div>

        <GlassButton
          id="profile-logout-btn"
          material="tinted"
          className="w-full"
          onClick={handleLogout}
        >
          Sign Out
        </GlassButton>
      </div>
    </div>
  )
}
