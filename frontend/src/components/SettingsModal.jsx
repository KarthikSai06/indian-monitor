import { useState } from 'react'
import { GlassActionButton } from './liquid-glass/glass-action-button'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from './liquid-glass/glass-dialog'
import { GlassInput } from './liquid-glass/glass-input'
import { GlassTabs } from './liquid-glass/glass-tabs'

const PROVIDERS = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    placeholder: 'AIzaSy…',
    keyLink: 'https://aistudio.google.com/app/apikey',
    keyLinkLabel: 'Get Gemini key',
    models: [
      { value: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Default · Fast & Balanced)' },
      { value: 'gemini-4-neon', label: 'Gemini 4 Neon (Frontier Fast)' },
      { value: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Deep Reasoning)' },
      { value: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Ultra Fast)' },
      { value: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (Lightweight)' },
      { value: 'gemma-4-31b-it', label: 'Gemma 4 31B IT (Open Weights)' },
      { value: 'gemma-4-26b-a4b-it', label: 'Gemma 4 26B A4B MoE (Open Weights)' },
    ],
    defaultModel: 'gemini-4-hydrogen',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    placeholder: 'sk-or-v1-…',
    keyLink: 'https://openrouter.ai/keys',
    keyLinkLabel: 'Get OpenRouter key',
    models: [
      { value: 'google/gemma-4-31b-it:free', label: 'Gemma 4 31B (:free)' },
      { value: 'google/gemma-4-26b-a4b-it:free', label: 'Gemma 4 26B A4B (:free)' },
      { value: 'nvidia/nemotron-3.5-lightning:free', label: 'Nemotron 3.5 Lightning (:free)' },
      { value: 'nvidia/nemotron-3-ultra-550b-a55b:free', label: 'Nemotron 3 Ultra 550B (:free)' },
      { value: 'google/gemini-4-hydrogen', label: 'Google Gemini 4 Hydrogen' },
      { value: 'openai/gpt-6.2-sol', label: 'OpenAI GPT-6.2 Sol' },
      { value: 'anthropic/claude-haiku-5.5', label: 'Anthropic Claude Haiku 5.5' },
      { value: 'anthropic/claude-sonnet-5.5', label: 'Anthropic Claude Sonnet 5.5' },
      { value: 'deepseek/deepseek-v4.1-flash', label: 'DeepSeek V4.1 Flash' },
      { value: 'qwen/qwen3.8-flash', label: 'Qwen 3.8 Flash' },
      { value: 'meta-llama/llama-4-maverick', label: 'Llama 4 Maverick' },
      { value: 'mistralai/mistral-small-2603', label: 'Mistral Small 2603' },
    ],
    defaultModel: 'google/gemma-4-31b-it:free',
  },
  {
    id: 'groq',
    name: 'Groq',
    placeholder: 'gsk_…',
    keyLink: 'https://console.groq.com/keys',
    keyLinkLabel: 'Get free Groq key',
    models: [
      { value: 'openai/gpt-oss-120b', label: 'OpenAI GPT-OSS 120B (Default)' },
      { value: 'openai/gpt-oss-20b', label: 'OpenAI GPT-OSS 20B' },
      { value: 'openai/gpt-oss-safeguard-20b', label: 'OpenAI GPT-OSS Safeguard 20B' },
    ],
    defaultModel: 'openai/gpt-oss-120b',
  },
]

const DEPRECATED_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.0-flash',
  'mistralai/mistral-7b-instruct',
  'google/gemma-2-9b-it:free',
  'meta-llama/llama-3-8b-instruct:free',
  'deepseek/deepseek-r1:free',
  'anthropic/claude-3-haiku',
  'openai/gpt-4o-mini',
  'gemma2-9b-it',
  'mixtral-8x7b-32768',
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'qwen/qwen-3.8-27b',
  'groq/compound',
])

function resolveInitialModel(providerId, savedModel) {
  const prov = PROVIDERS.find((p) => p.id === providerId) || PROVIDERS[0]
  if (!savedModel || DEPRECATED_MODELS.has(savedModel)) return prov.defaultModel
  return savedModel
}

function SettingsForm({ onClose }) {
  const savedProvider = localStorage.getItem('ai_provider') || 'gemini'
  const savedKey = localStorage.getItem('ai_key') || localStorage.getItem('gemini_key') || ''
  const savedModel = localStorage.getItem('ai_model') || ''

  const [provider, setProvider] = useState(savedProvider)
  const [apiKey, setApiKey] = useState(savedKey)
  const [model, setModel] = useState(() => resolveInitialModel(savedProvider, savedModel))
  const [customModel, setCustomModel] = useState('')
  const [useCustom, setUseCustom] = useState(() => {
    const prov = PROVIDERS.find((p) => p.id === savedProvider)
    return Boolean(savedModel && !DEPRECATED_MODELS.has(savedModel) && prov && !prov.models.some((m) => m.value === savedModel))
  })
  const [liveModels, setLiveModels] = useState({})
  const [syncMsg, setSyncMsg] = useState('')
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)

  const currentProvider = PROVIDERS.find((p) => p.id === provider) || PROVIDERS[0]
  const providerOptions = liveModels[provider] || currentProvider.models
  const selectOptions =
    model && !providerOptions.some((o) => o.value === model)
      ? [...providerOptions, { value: model, label: model }]
      : providerOptions

  const effectiveModel = useCustom ? customModel.trim() || currentProvider.defaultModel : model || currentProvider.defaultModel

  const handleProviderChange = (id) => {
    setProvider(id)
    setTestResult(null)
    setSyncMsg('')
    setUseCustom(false)
    const p = PROVIDERS.find((pr) => pr.id === id)
    setModel(p?.defaultModel || '')
  }

  const handleSyncModels = async () => {
    setSyncMsg('Fetching models…')
    try {
      const headers = apiKey.trim() ? { 'X-AI-Key': apiKey.trim(), 'X-Gemini-Key': apiKey.trim() } : {}
      const res = await fetch(`/api/ai/models?provider=${encodeURIComponent(provider)}`, { headers })
      const data = await res.json()
      if (Array.isArray(data.models) && data.models.length > 0) {
        const curatedMap = new Map(currentProvider.models.map((m) => [m.value, m.label]))
        const formatted = data.models.map((id) => ({
          value: id,
          label: curatedMap.get(id) || id,
        }))
        setLiveModels((prev) => ({ ...prev, [provider]: formatted }))
        if (!formatted.some((m) => m.value === model)) {
          setModel(data.defaultModel || formatted[0].value)
        }
        setSyncMsg(data.live ? `Synced ${formatted.length} live ${currentProvider.name} models.` : `Showing updated ${currentProvider.name} catalog.`)
      } else {
        setSyncMsg('Could not fetch live list; showing curated catalog.')
      }
    } catch {
      setSyncMsg('Could not reach model catalog.')
    }
  }

  const handleTest = async () => {
    const key = apiKey.trim()
    if (!key) return
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-AI-Key': key,
          'X-AI-Provider': provider,
          'X-AI-Model': effectiveModel,
          'X-Gemini-Key': key,
        },
        body: JSON.stringify({ messages: [{ role: 'user', content: 'Reply with only: OK' }] }),
      })
      const bodyText = await res.text()
      if (res.ok || res.status === 429 || /rate.?limit/i.test(bodyText)) {
        setTestResult({ ok: true, msg: res.status === 429 ? 'Key recognized (currently rate-limited).' : `Connected (${effectiveModel}).` })
      } else {
        let parsedErr = ''
        try {
          parsedErr = JSON.parse(bodyText)?.error || ''
        } catch {
          parsedErr = ''
        }
        setTestResult({ ok: false, msg: parsedErr || `Connection failed (HTTP ${res.status}). Check your key and model.` })
      }
    } catch {
      setTestResult({ ok: false, msg: 'Network error while testing key.' })
    }
    setTesting(false)
  }

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem('ai_provider', provider)
      localStorage.setItem('ai_key', apiKey.trim())
      localStorage.setItem('ai_model', effectiveModel)
      localStorage.setItem('gemini_key', apiKey.trim())
    } else {
      localStorage.removeItem('ai_provider')
      localStorage.removeItem('ai_key')
      localStorage.removeItem('ai_model')
      localStorage.removeItem('gemini_key')
    }
    onClose()
    window.location.reload()
  }

  return (
    <GlassDialogContent
      tint={0.97}
      blur={24}
      dim={0.55}
      optics={{ frostMix: 1, frostEdge: 1, bendDepth: 0 }}
      className="overflow-hidden"
    >
      <GlassDialogTitle>AI Provider Settings</GlassDialogTitle>
      <GlassDialogDescription>Connect your preferred provider and model for briefings, map telemetry, and translations.</GlassDialogDescription>
      <div className="min-h-0 overflow-x-hidden overflow-y-auto px-0.5" style={{ display: 'grid', gap: 16 }}>
        <GlassTabs
          aria-label="AI provider"
          value={provider}
          onValueChange={handleProviderChange}
          options={PROVIDERS.map((p) => ({
            value: p.id,
            label: p.id === 'openrouter' ? 'OpenRouter' : p.id === 'gemini' ? 'Gemini' : 'Groq',
          }))}
        />
        <label className="bm-field-label">
          API key
          <GlassInput
            material="tinted"
            className="w-full bg-background/90"
            type="password"
            autoComplete="off"
            aria-label="API key"
            placeholder={currentProvider.placeholder}
            value={apiKey}
            onValueChange={(value) => {
              setApiKey(value)
              setTestResult(null)
            }}
            clearable={false}
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a href={currentProvider.keyLink} target="_blank" rel="noreferrer" className="text-caption text-brand underline underline-offset-4">
            {currentProvider.keyLinkLabel} ↗
          </a>
          <button
            type="button"
            onClick={handleSyncModels}
            className="font-mono text-micro text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Sync live models
          </button>
        </div>

        {!useCustom ? (
          <label className="bm-field-label">
            Model
            <select
              aria-label="Model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-background px-3 text-ui text-foreground focus:border-foreground focus:outline-none"
            >
              {selectOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="bm-field-label">
            Custom model ID
            <GlassInput
              material="tinted"
              className="w-full bg-background/90"
              aria-label="Custom model ID"
              placeholder={currentProvider.defaultModel}
              value={customModel || model}
              onValueChange={setCustomModel}
              clearable={false}
            />
          </label>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-micro text-muted-foreground">
          <span>{syncMsg || `${selectOptions.length} verified models ready`}</span>
          <button
            type="button"
            onClick={() => {
              if (!useCustom && !customModel) setCustomModel(model)
              setUseCustom((v) => !v)
            }}
            className="font-mono underline underline-offset-4 hover:text-foreground"
          >
            {useCustom ? 'Use preset list' : 'Custom model ID'}
          </button>
        </div>

        {testResult && (
          <p role="status" className="bm-inline-message">
            {testResult.msg}
          </p>
        )}
        <GlassActionButton
          material="tinted"
          className="border border-border bg-stage text-foreground"
          onAction={handleTest}
          pendingLabel="Testing"
          successLabel="Checked"
          resetAfter={2500}
          disabled={!apiKey.trim() || testing}
        >
          Test connection
        </GlassActionButton>
        <p className="text-micro text-faint">
          No API key? Live news feeds, classification, USGS earthquakes, NASA Earth events &amp; Open-Meteo weather still run free automatically.
        </p>
      </div>
      <GlassDialogFooter>
        <GlassDialogClose onClick={onClose}>Cancel</GlassDialogClose>
        <GlassDialogClose variant="solid" onClick={handleSave}>
          Save &amp; Reload
        </GlassDialogClose>
      </GlassDialogFooter>
    </GlassDialogContent>
  )
}

export default function SettingsModal({ open, onClose }) {
  return (
    <GlassDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      {open && <SettingsForm onClose={onClose} />}
    </GlassDialog>
  )
}
