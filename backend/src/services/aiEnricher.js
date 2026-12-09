const axios = require('axios');

const DEFAULT_MODELS = {
  gemini: 'gemini-4-hydrogen',
  openrouter: 'google/gemma-4-31b-it:free',
  groq: 'openai/gpt-oss-120b',
};

const CURATED_MODELS = {
  gemini: [
    'gemini-4-hydrogen',
    'gemini-4-neon',
    'gemini-4-carbon',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemma-4-31b-it',
    'gemma-4-26b-a4b-it',
  ],
  openrouter: [
    'google/gemma-4-31b-it:free',
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-3.5-lightning:free',
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'google/gemini-4-hydrogen',
    'openai/gpt-6.2-sol',
    'anthropic/claude-haiku-5.5',
    'anthropic/claude-sonnet-5.5',
    'deepseek/deepseek-v4.1-flash',
    'qwen/qwen3.8-flash',
    'meta-llama/llama-4-maverick',
    'mistralai/mistral-small-2603',
  ],
  groq: [
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    'openai/gpt-oss-safeguard-20b',
  ],
};

// ─── Key resolution ──────────────────────────────────────────────────────────
function resolveKey(apiKey) {
  const key =
    apiKey ||
    process.env.AI_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.GROQ_API_KEY ||
    process.env.OPENROUTER_API_KEY;
  if (!key || key === 'your_gemini_api_key_here' || key === 'your_openrouter_api_key_here') {
    throw new Error('MISSING_API_KEY');
  }
  return key.trim();
}

// ─── Auto-detect provider from key format ────────────────────────────────────
function detectProvider(key, explicitProvider) {
  if (explicitProvider && explicitProvider !== 'auto') return explicitProvider;
  if (!key) return 'gemini';
  if (key.startsWith('sk-or-')) return 'openrouter';
  if (key.startsWith('gsk_')) return 'groq';
  if (key.startsWith('AIza')) return 'gemini';
  return 'gemini';
}

function normalizeModelForProvider(provider, modelHint) {
  const trimmed = (modelHint || '').trim();
  if (!trimmed) return DEFAULT_MODELS[provider] || DEFAULT_MODELS.gemini;
  if (provider === 'gemini' && /^gemini-(1\.5|2\.0|2\.5)-/i.test(trimmed)) {
    return DEFAULT_MODELS.gemini;
  }
  if (
    provider === 'groq' &&
    /^(llama-3\.3-70b-versatile|llama-3\.1-8b-instant|gemma2-9b-it|mixtral-8x7b|qwen\/qwen-3\.8|groq\/compound)/i.test(trimmed)
  ) {
    return DEFAULT_MODELS.groq;
  }
  return trimmed;
}

function formatAxiosError(err, provider) {
  const status = err.response?.status;
  const apiMsg =
    err.response?.data?.error?.message ||
    err.response?.data?.message ||
    err.message ||
    'Request failed';
  const wrapped = new Error(`${provider.toUpperCase()} ${status || ''} ${apiMsg}`.trim());
  wrapped.status = status || 500;
  return wrapped;
}

// ─── Live provider model listing ─────────────────────────────────────────────
async function listProviderModels(provider = 'gemini', apiKey = '') {
  const p = ['gemini', 'openrouter', 'groq'].includes(provider) ? provider : 'gemini';
  const key = (apiKey || '').trim();

  if (p === 'openrouter') {
    try {
      const { data } = await axios.get('https://openrouter.ai/api/v1/models', { timeout: 8000 });
      const raw = Array.isArray(data?.data) ? data.data : [];
      const allIds = raw.map((m) => m.id).filter(Boolean);
      const freeIds = allIds.filter((id) => id.endsWith(':free'));
      const priorityIds = CURATED_MODELS.openrouter.filter((id) => allIds.includes(id));
      const others = allIds
        .filter((id) => !id.includes(':beta') && !id.includes(':batch') && !id.includes(':tee'))
        .slice(0, 40);
      const merged = [...new Set([...priorityIds, ...freeIds, ...others])];
      if (merged.length > 0) {
        return { provider: p, live: true, defaultModel: DEFAULT_MODELS.openrouter, models: merged };
      }
    } catch {
      // Fallback to curated list below
    }
  }

  if (p === 'groq' && key) {
    try {
      const { data } = await axios.get('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${key}` },
        timeout: 8000,
      });
      const ids = (data?.data || [])
        .map((m) => m.id)
        .filter((id) => id && !/whisper|tts|playai|prompt-guard|orpheus/i.test(id));
      const merged = [...new Set([...ids])];
      if (merged.length > 0) {
        return {
          provider: p,
          live: true,
          defaultModel: merged.includes(DEFAULT_MODELS.groq) ? DEFAULT_MODELS.groq : merged[0],
          models: merged,
        };
      }
    } catch {
      // Fallback to curated list below
    }
  }

  if (p === 'gemini' && key) {
    try {
      const { data } = await axios.get(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
        { timeout: 8000 }
      );
      const ids = (data?.models || [])
        .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map((m) => String(m.name || '').replace(/^models\//, ''))
        .filter((id) => id && !/embedding|tts|image|nano-banana|genie|lyria|transcribe|robotics/i.test(id) && !/(1\.5|2\.0|2\.5)/i.test(id));
      if (ids.length > 0) {
        const merged = [...new Set([...CURATED_MODELS.gemini.filter((id) => ids.includes(id)), ...ids])];
        return {
          provider: p,
          live: true,
          defaultModel: merged.includes(DEFAULT_MODELS.gemini) ? DEFAULT_MODELS.gemini : merged[0],
          models: merged,
        };
      }
    } catch {
      // Fallback to curated list below
    }
  }

  return {
    provider: p,
    live: false,
    defaultModel: DEFAULT_MODELS[p],
    models: CURATED_MODELS[p],
  };
}

// ─── Unified generation function ─────────────────────────────────────────────
async function generateWithPrompt(prompt, apiKey, providerHint, modelHint) {
  const key = resolveKey(apiKey);
  const provider = detectProvider(key, providerHint);

  if (provider === 'openrouter') {
    return generateWithOpenRouter(prompt, key, modelHint);
  }
  if (provider === 'groq') {
    return generateWithGroq(prompt, key, modelHint);
  }
  return generateWithGemini(prompt, key, modelHint);
}

// ─── Gemini (REST v1beta -> v1 fallback) ──────────────────────────────────────
async function generateWithGemini(prompt, key, modelHint) {
  const model = normalizeModelForProvider('gemini', modelHint);
  const payload = { contents: [{ role: 'user', parts: [{ text: prompt }] }] };
  try {
    const { data } = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      payload,
      { headers: { 'Content-Type': 'application/json' }, timeout: 30000 }
    );
    return data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  } catch (err) {
    throw formatAxiosError(err, 'gemini');
  }
}

// ─── OpenRouter ──────────────────────────────────────────────────────────────
async function generateWithOpenRouter(prompt, key, modelHint) {
  const model = normalizeModelForProvider('openrouter', modelHint);
  try {
    const { data } = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 2048,
      },
      {
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://bharat-monitor.app',
          'X-Title': 'Bharat Monitor',
        },
        timeout: 30000,
      }
    );
    return data.choices?.[0]?.message?.content || '';
  } catch (err) {
    throw formatAxiosError(err, 'openrouter');
  }
}

// ─── Groq ────────────────────────────────────────────────────────────────────
async function generateWithGroq(prompt, key, modelHint) {
  const model = normalizeModelForProvider('groq', modelHint);
  try {
    const { data } = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model,
        messages: [{ role: 'user', content: prompt }],
        max_completion_tokens: 2048,
      },
      {
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );
    return data.choices?.[0]?.message?.content || '';
  } catch (err) {
    throw formatAxiosError(err, 'groq');
  }
}

// ─── Streaming Chat (Gemini SSE stream; OpenRouter/Groq use polled) ──────────
async function chatWithGemini(messages, apiKey, providerHint, modelHint) {
  const key = resolveKey(apiKey);
  const provider = detectProvider(key, providerHint);

  if (provider === 'openrouter' || provider === 'groq') {
    return chatNonStreaming(messages, key, provider, modelHint);
  }

  const systemInstruction =
    'You are Bharat AI, an expert on Indian news, politics, culture, economy, and current affairs. Answer concisely and helpfully. Respond in the same language the user writes in.';
  const model = normalizeModelForProvider('gemini', modelHint);
  const contents = messages.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }],
  }));

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
      }),
      signal: AbortSignal.timeout(30000),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const err = new Error(`GEMINI ${response.status} ${errText.slice(0, 200)}`);
    err.status = response.status;
    throw err;
  }

  async function* wrapStream() {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payload);
          const text = parsed.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
          if (text) yield { text: () => text };
        } catch {
          // ignore partial SSE JSON
        }
      }
    }
  }

  return wrapStream();
}

async function* chatNonStreaming(messages, key, provider, modelHint) {
  const systemMsg =
    'You are Bharat AI, an expert on Indian news, politics, culture, economy, and current affairs. Answer concisely and helpfully. Respond in the same language the user writes in.';
  const formattedMessages = [
    { role: 'system', content: systemMsg },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  let responseText = '';
  if (provider === 'openrouter') {
    const model = normalizeModelForProvider('openrouter', modelHint);
    try {
      const { data } = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        { model, messages: formattedMessages, max_tokens: 1024 },
        {
          headers: {
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://bharat-monitor.app',
            'X-Title': 'Bharat Monitor',
          },
          timeout: 30000,
        }
      );
      responseText = data.choices?.[0]?.message?.content || 'No response.';
    } catch (err) {
      throw formatAxiosError(err, 'openrouter');
    }
  } else if (provider === 'groq') {
    const model = normalizeModelForProvider('groq', modelHint);
    try {
      const { data } = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        { model, messages: formattedMessages, max_completion_tokens: 1024 },
        {
          headers: {
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      );
      responseText = data.choices?.[0]?.message?.content || 'No response.';
    } catch (err) {
      throw formatAxiosError(err, 'groq');
    }
  }

  if (responseText) yield { text: () => responseText };
}

// ─── Translation ─────────────────────────────────────────────────────────────
async function translateBatch(texts, targetLang, apiKey, providerHint, modelHint) {
  const langNames = {
    hi: 'Hindi',
    ta: 'Tamil',
    te: 'Telugu',
    kn: 'Kannada',
    bn: 'Bengali',
    gu: 'Gujarati',
    mr: 'Marathi',
    ml: 'Malayalam',
    pa: 'Punjabi',
    or: 'Odia',
    as: 'Assamese',
    ur: 'Urdu',
    sa: 'Sanskrit',
    sd: 'Sindhi',
    ks: 'Kashmiri',
    ne: 'Nepali',
    kok: 'Konkani',
    brx: 'Bodo',
    sat: 'Santali',
    mai: 'Maithili',
    doi: 'Dogri',
    mni: 'Manipuri',
    en: 'English',
  };
  const langName = langNames[targetLang] || 'Hindi';
  if (!texts || texts.length === 0) return [];

  const numbered = texts.map((t, i) => `[${i}] ${t}`).join('\n---\n');
  const prompt = `Translate each of the following numbered Indian news texts to ${langName}.
Rules:
- Keep each item numbered with [index] prefix exactly as shown
- Separate items with ---
- Return ONLY the translated texts in the same numbered format
- Do NOT add explanations, do NOT skip any item

${numbered}`;

  try {
    const raw = (await generateWithPrompt(prompt, apiKey, providerHint, modelHint)).trim();
    const parts = raw.split(/\n?---\n?/);
    const results = new Array(texts.length).fill('');
    for (const part of parts) {
      const match = part.match(/^\[(\d+)\]\s*([\s\S]*)/);
      if (match) {
        const idx = parseInt(match[1], 10);
        if (idx >= 0 && idx < texts.length) results[idx] = match[2].trim();
      }
    }
    return results.map((r, i) => r || texts[i]);
  } catch (err) {
    console.error('[AI] translateBatch error:', err.message);
    return texts;
  }
}

// ─── Weather Summary ─────────────────────────────────────────────────────────
async function generateWeatherSummary(city, weatherData, apiKey, providerHint, modelHint) {
  const prompt = `You are a friendly Indian weather reporter. Write a 3-sentence AI forecast summary for ${city} based on this data: ${JSON.stringify(weatherData)}. Be conversational, mention how residents should prepare, and include a local touch. Return only the summary text.`;
  return (await generateWithPrompt(prompt, apiKey, providerHint, modelHint)).trim();
}

// ─── Dashboard Data ───────────────────────────────────────────────────────────
async function generateDashboardData(articles, rawEvents, apiKey, providerHint, modelHint) {
  const titles = articles.slice(0, 40).map((a) => `${a.title} [${a.source}]`).join('\n');

  const prompt = `You are the master AI for Bharat Monitor, India's premier news dashboard.
I will provide you with live Indian news headlines and a list of raw actual upcoming events.

Your task is to analyze these simultaneously and generate a single unified JSON object with four keys: "insights", "hashtags", "incidents", and "events".

Raw Events: ${JSON.stringify(rawEvents)}

Headlines:
${titles}

OUTPUT FORMAT STRICTLY AS A RAW JSON OBJECT (No markdown, no wrappers):
{
  "insights": {
    "trending": ["topic1", "topic2", "topic3", "topic4", "topic5", "topic6"],
    "sentiment": { "positive": 50, "negative": 30, "neutral": 20 },
    "factCheck": [{"claim": "...", "verdict": "true|false|mixed"}],
    "predicted": ["prediction1", "prediction2", "prediction3"]
  },
  "hashtags": ["#India", "#Economy", "#Tech", "#Monsoon", "#Policy", "#Defence", "#ISRO", "#Markets"],
  "incidents": [
    {
      "id": 1,
      "name": "<City — Short incident title>",
      "city": "<City name>",
      "state": "<State name>",
      "lat": <latitude as float, within India: 8.0 to 37.0>,
      "lng": <longitude as float, within India: 68.0 to 97.5>,
      "type": "<one of: alert|warn|safe>",
      "desc": "<1-2 sentence description>"
    }
  ],
  "events": [
    {
      "festival": "<Title of event, max 5 words>",
      "desc": "<1-sentence summary based precisely on raw events list>",
      "state": "<Location or 'India'>",
      "pos": [<latitude 8-37>, <longitude 68-97.5>],
      "month": "<e.g. 'Oct', 'Next Wk', 'Live'>",
      "emoji": "<1 fitting emoji>",
      "color": "<A vibrant Hex color string like '#a29bfe'>"
    }
  ]
}

RULES:
- "insights" must reflect the headlines.
- "incidents" must extract 4 to 8 active geopolitical/disaster/political incidents mentioned in the headlines. Type 'alert' for severe (floods, crashes, violence), 'warn' for caution, 'safe' for good events.
- "events" must format ONLY the Raw Events provided into the strict UI schema above. Don't invent fake events. If location is pan-India, use pos [22.0, 80.0].
`;

  const text = (await generateWithPrompt(prompt, apiKey, providerHint, modelHint))
    .trim()
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '');

  try {
    const rawData = JSON.parse(text || '{}');
    if (!rawData.insights) rawData.insights = { trending: [], predicted: [] };
    if (!rawData.events) rawData.events = [];
    if (!rawData.incidents) rawData.incidents = [];

    if (!Array.isArray(rawData.hashtags)) {
      rawData.hashtags = Array.isArray(rawData.insights?.hashtags) ? rawData.insights.hashtags : [];
    }

    rawData.incidents = rawData.incidents
      .filter((inc) => inc.lat >= 8 && inc.lat <= 37 && inc.lng >= 68 && inc.lng <= 97.5)
      .map((inc, i) => ({
        ...inc,
        id: i + 1,
        pos: [parseFloat(inc.lat), parseFloat(inc.lng)],
        type: ['alert', 'warn', 'safe'].includes(inc.type) ? inc.type : 'warn',
      }));

    return rawData;
  } catch (err) {
    console.error('[AI] Mega-Endpoint parse error:', err.message);
    throw err;
  }
}

async function summarizeArticle({ title = '', description = '', source = '' }, apiKey, providerHint, modelHint) {
  const prompt = `Summarize this Indian news story in exactly 3 short, crisp bullet points (no preamble, plain factual text).
Source: ${source || 'News Desk'}
Headline: ${title}
Details: ${description}

Return ONLY valid JSON: {"bullets":["bullet 1","bullet 2","bullet 3"]}`;

  const raw = (await generateWithPrompt(prompt, apiKey, providerHint, modelHint))
    .trim()
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '');
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.bullets) && parsed.bullets.length > 0) {
      return parsed.bullets.slice(0, 3).map((b) => String(b).trim()).filter(Boolean);
    }
  } catch {
    // Fallback: extract up to 3 lines if model returned markdown bullets instead of JSON
  }
  const lines = raw
    .split('\n')
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length > 10)
    .slice(0, 3);
  return lines.length > 0 ? lines : [title];
}

async function enrichArticles(articles) {
  return articles;
}

async function translateText(text, targetLang, apiKey, providerHint, modelHint) {
  if (!targetLang || targetLang === 'en') return text;
  const result = await translateBatch([text], targetLang, apiKey, providerHint, modelHint);
  return result[0] || text;
}

async function generateInsights() {
  return {};
}

async function generateIncidents() {
  return [];
}

module.exports = {
  enrichArticles,
  summarizeArticle,
  translateText,
  translateBatch,
  generateWeatherSummary,
  generateDashboardData,
  generateInsights,
  chatWithGemini,
  generateIncidents,
  detectProvider,
  listProviderModels,
};
