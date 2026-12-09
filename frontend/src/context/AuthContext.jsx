import { useCallback, useEffect, useRef, useState } from 'react'
import { AuthContext } from './auth-context'

const isProd = import.meta.env.PROD
const backendURL = isProd
  ? import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'https://indian-monitor.onrender.com'
  : ''
const API_BASE = `${backendURL}/api/auth`

function getCachedUser() {
  try {
    const raw = localStorage.getItem('bm_user_cache')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function setCachedUser(user) {
  if (user) localStorage.setItem('bm_user_cache', JSON.stringify(user))
  else localStorage.removeItem('bm_user_cache')
}

function getStoredToken() {
  return localStorage.getItem('bm_token') || null
}

function authFetch(url, options = {}) {
  const token = getStoredToken()
  const headers = { ...options.headers }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return fetch(url, { credentials: 'include', ...options, headers })
}

async function parseJsonSafe(res) {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    return { error: res.ok ? 'Invalid server response' : `Server error (${res.status}). Please retry.` }
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getCachedUser())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const authSetExplicitly = useRef(false)

  const checkAuth = useCallback(async () => {
    if (authSetExplicitly.current) return
    const tokenBefore = getStoredToken()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)
    try {
      const res = await authFetch(`${API_BASE}/me`, { signal: controller.signal })
      if (res.ok) {
        const data = await parseJsonSafe(res)
        if (data.user) {
          setUser(data.user)
          setCachedUser(data.user)
        }
      } else if (!authSetExplicitly.current) {
        setUser(null)
        if (getStoredToken() === tokenBefore) {
          localStorage.removeItem('bm_token')
        }
      }
    } catch {
      if (!authSetExplicitly.current) {
        setUser(null)
      }
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('auth') === 'success') {
      const urlToken = params.get('token')
      if (urlToken) {
        localStorage.setItem('bm_token', urlToken)
        authSetExplicitly.current = true
      }
      window.history.replaceState({}, '', window.location.pathname)
      checkAuth()
    }
  }, [checkAuth])

  const signup = async (name, email, password) => {
    setError(null)
    try {
      const res = await authFetch(`${API_BASE}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await parseJsonSafe(res)
      if (!res.ok) throw new Error(data.error || 'Signup failed')
      if (data.token) localStorage.setItem('bm_token', data.token)
      authSetExplicitly.current = true
      setUser(data.user)
      setLoading(false)
      setCachedUser(data.user)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const login = async (email, password) => {
    setError(null)
    try {
      const res = await authFetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await parseJsonSafe(res)
      if (!res.ok) throw new Error(data.error || 'Login failed')
      if (data.token) localStorage.setItem('bm_token', data.token)
      authSetExplicitly.current = true
      setUser(data.user)
      setLoading(false)
      setCachedUser(data.user)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const logout = async () => {
    authSetExplicitly.current = false
    try {
      await authFetch(`${API_BASE}/logout`, { method: 'POST' })
    } catch {
      // ignore network error on logout
    }
    localStorage.removeItem('bm_token')
    setCachedUser(null)
    setUser(null)
  }

  const selectTier = async (tier) => {
    setError(null)
    try {
      const res = await authFetch(`${API_BASE}/select-tier`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      })
      const data = await parseJsonSafe(res)
      if (!res.ok) throw new Error(data.error || 'Failed to set plan')
      setUser(data.user)
      setCachedUser(data.user)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const updateProfile = async (updates) => {
    setError(null)
    try {
      const res = await authFetch(`${API_BASE}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const data = await parseJsonSafe(res)
      if (!res.ok) throw new Error(data.error || 'Update failed')
      setUser(data.user)
      setCachedUser(data.user)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const changePassword = async (currentPassword, newPassword) => {
    setError(null)
    try {
      const res = await authFetch(`${API_BASE}/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const data = await parseJsonSafe(res)
      if (!res.ok) throw new Error(data.error || 'Password change failed')
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const loginWithGoogle = () => {
    const oauthHost = import.meta.env.DEV ? 'http://localhost:3001' : backendURL
    window.location.href = `${oauthHost}/api/auth/google`
  }

  const clearError = () => setError(null)

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        signup,
        login,
        logout,
        selectTier,
        updateProfile,
        changePassword,
        loginWithGoogle,
        clearError,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
