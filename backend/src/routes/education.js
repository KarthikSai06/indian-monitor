const express = require('express');
const router = express.Router();
const NodeCache = require('node-cache');
const { getNews, fetchAllFeeds } = require('../services/rssFetcher');
const { classifyArticle, cleanHtml } = require('../services/newsClassifier');

const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 }); // 10 min cache

const EDU_PATTERNS = {
  Exams: /\b(exams?|upsc|neet|jee|ssc|kpsc|cuet|gate|ibps|clat|ctet|admit cards?|hall tickets?|syllabus|entrance|aptitude|competitive|nta)\b/i,
  Results: /\b(results?|merit lists?|cut-?offs?|toppers?|rank(?:ings?)?|scorecards?|declared|counsel+ing|admissions?|seat allotments?)\b/i,
  Jobs: /\b(jobs?|recruit\w*|vacanc(?:y|ies)|hiring|internships?|placements?|sarkari|walk-in|apply online|notifications?|employment)\b/i,
  Materials: /\b(study materials?|notes|pdfs?|question papers?|previous year|pyq|mock tests?|sample papers?|textbooks?|answer keys?|downloads?)\b/i,
  Career: /\b(career|guidance|skills?|certifications?|diplomas?|workshops?|seminars?|trainings?|mentorships?)\b/i,
  Scholarships: /\b(scholarships?|fellowships?|stipends?|financial aid|grants?|education loans?|fee waivers?)\b/i,
  Learning: /\b(courses?|tutorials?|video lectures?|online classes?|mooc|nptel|swayam|coursera|edx|udemy|e-learning|bootcamps?|webinars?|free courses?|coding|learn)\b/i,
  College: /\b(colleges?|universit(?:y|ies)|circulars?|timetables?|fees?|hostels?|convocations?|affiliations?|naac|campus\w*|reopening|academic calendars?|semesters?|deans?|registrars?|autonomous|ugc|aicte|iits?|iims?|nits?)\b/i,
};

function detectProvider(key, hint) {
  if (hint && ['gemini', 'groq', 'openrouter'].includes(hint.toLowerCase())) {
    return hint.toLowerCase();
  }
  if (!key) return null;
  if (key.startsWith('sk-or-')) return 'openrouter';
  if (key.startsWith('gsk_')) return 'groq';
  return 'gemini';
}

function resolveKey(apiKey) {
  const key =
    apiKey ||
    process.env.AI_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.GROQ_API_KEY ||
    process.env.OPENROUTER_API_KEY;
  if (!key || key === 'your_gemini_api_key_here') return null;
  return key.trim();
}

async function generateTextWithProvider(prompt, key, provider, modelHint) {
  if (provider === 'groq') {
    const model =
      modelHint && !/llama-3\.3-70b-versatile|llama-3\.1-8b-instant/i.test(modelHint)
        ? modelHint
        : 'openai/gpt-oss-120b';
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], temperature: 0.4, max_completion_tokens: 2048 }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Groq HTTP ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || '';
  }

  if (provider === 'openrouter') {
    const model = modelHint || 'google/gemma-2-9b-it:free';
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
        'HTTP-Referer': 'https://bharatmonitor.in',
        'X-Title': 'Bharat Monitor',
      },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], temperature: 0.4 }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || '';
  }

  const model = modelHint || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function generateEducationNews(category, apiKey, providerHint, modelHint) {
  const key = resolveKey(apiKey);
  if (!key) return [];

  const provider = detectProvider(key, providerHint);
  const cacheKey = `edu_ai_${provider}_${category}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const catFilter = category === 'all' ? 'all categories' : category;
  const prompt = `You are an Indian education news aggregator. Generate 12 realistic, current education news items for India (${catFilter}).
Today's date: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.
Categories allowed: Exams, Results, Jobs, Materials, Career, Scholarships, Learning, College.
Return ONLY a valid JSON array of objects (no markdown):
[{"title":"...","description":"2 concise sentences","category":"Exams|Results|Jobs|Materials|Career|Scholarships|Learning|College","state":"Indian state name or India","source":"official agency or news portal","priority":"high|medium|low","date":"ISO date string","link":"https://nta.ac.in or official source URL","hasDownload":false}]`;

  try {
    const rawText = await generateTextWithProvider(prompt, key, provider, modelHint);
    const cleaned = rawText.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) return [];

    const normalized = parsed.map((a, i) => ({
      id: `edu_ai_${Date.now()}_${i}`,
      title: cleanHtml(a.title || ''),
      description: cleanHtml(a.description || ''),
      link: a.link || '#',
      pubDate: a.date || new Date().toISOString(),
      source: a.source || 'Education Portal',
      thumbnail: null,
      category: EDU_PATTERNS[a.category] ? a.category : 'Exams',
      state: a.state || 'India',
      priority: a.priority || 'medium',
      hasDownload: Boolean(a.hasDownload),
      feedCategory: 'education',
      sentiment: 'neutral',
      importance: a.priority === 'high' ? 5 : a.priority === 'medium' ? 3 : 2,
      tags: [],
    }));

    cache.set(cacheKey, normalized);
    return normalized;
  } catch (err) {
    console.error(`[EDU] AI generation (${provider}) failed:`, err.message);
    return [];
  }
}

function classifyEducationArticle(article) {
  const base = classifyArticle(article);
  const validSubCats = Object.keys(EDU_PATTERNS);
  if (article.category && validSubCats.includes(article.category)) {
    return { ...base, category: article.category };
  }

  const text = `${base.title || ''} ${base.description || ''}`;
  let bestCat = 'Exams';
  let bestHits = 0;

  for (const [cat, regex] of Object.entries(EDU_PATTERNS)) {
    const matches = text.match(new RegExp(regex.source, 'gi'));
    const hits = matches ? matches.length : 0;
    if (hits > bestHits) {
      bestHits = hits;
      bestCat = cat;
    }
  }

  return {
    ...base,
    category: bestCat,
  };
}

const INDIA_EDU_SCOPE_RE = /\b(india|indian|cbse|icse|upsc|neet|jee|iit|iim|nit|ugc|aicte|cuet|ssc|nta|ncert|swayam|nptel|ignou|gate|cat|clat|aiims|isro|delhi|mumbai|karnataka|bengaluru|tamil nadu|chennai|kerala|hyderabad|telangana|maharashtra|uttar pradesh|rajasthan|gujarat|bihar|odisha|west bengal|assam|punjab|haryana)\b/i;

function isEduRelevant(article) {
  if (article.feedCategory === 'education') return true;
  const text = `${article.title || ''} ${article.description || ''}`;
  return INDIA_EDU_SCOPE_RE.test(text) && Object.values(EDU_PATTERNS).some((re) => re.test(text));
}

// GET /api/education?category=all&page=1&search=
router.get('/', async (req, res) => {
  const category = req.query.category || 'all';
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(req.query.limit, 10) || 20));
  const search = (req.query.search || '').trim().toLowerCase();
  const apiKey = req.headers['x-ai-key'] || req.headers['x-gemini-key'] || '';
  const providerHint = req.headers['x-ai-provider'] || '';
  const modelHint = req.headers['x-ai-model'] || '';

  try {
    let rssResult = getNews('education', 1, 150);
    if (!rssResult.articles || rssResult.articles.length === 0) {
      await fetchAllFeeds().catch(() => {});
      rssResult = getNews('education', 1, 150);
    }

    const baseEdu = (rssResult.articles || []).map((a) => ({ ...a, feedCategory: 'education' }));
    const crossPool = (getNews('all', 1, 260).articles || []).filter(isEduRelevant);
    const seen = new Set();
    const combinedRaw = [];
    for (const item of [...baseEdu, ...crossPool]) {
      const k = (item.link || item.title || '').toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      combinedRaw.push(item);
    }

    let articles = combinedRaw.map(classifyEducationArticle);

    if (articles.length < 5) {
      const aiArticles = await generateEducationNews('all', apiKey, providerHint, modelHint);
      const existingTitles = new Set(articles.map((a) => a.title?.toLowerCase().slice(0, 40)));
      const uniqueAI = aiArticles.filter((a) => !existingTitles.has(a.title?.toLowerCase().slice(0, 40)));
      articles = [...articles, ...uniqueAI];
    }

    const stats = {
      total: articles.length,
      Exams: 0,
      Results: 0,
      Jobs: 0,
      Materials: 0,
      Career: 0,
      Scholarships: 0,
      Learning: 0,
      College: 0,
    };
    for (const a of articles) {
      const cat = a.category || 'Exams';
      if (stats[cat] !== undefined) stats[cat]++;
    }

    if (category && category !== 'all') {
      const catMap = {
        exams: 'Exams',
        results: 'Results',
        jobs: 'Jobs',
        materials: 'Materials',
        career: 'Career',
        scholarships: 'Scholarships',
        learning: 'Learning',
        college: 'College',
      };
      const target = catMap[category.toLowerCase()] || category;
      articles = articles.filter((a) => a.category === target);
    }

    if (search) {
      articles = articles.filter(
        (a) =>
          a.title?.toLowerCase().includes(search) ||
          a.description?.toLowerCase().includes(search) ||
          a.state?.toLowerCase().includes(search)
      );
    }

    const start = (page - 1) * limit;
    const paged = articles.slice(start, start + limit);

    res.json({
      articles: paged,
      total: articles.length,
      page,
      hasMore: start + limit < articles.length,
      stats,
    });
  } catch (err) {
    console.error('[EDU] Route error:', err.message);
    res.status(500).json({ error: 'Failed to fetch education news', articles: [] });
  }
});

module.exports = router;
