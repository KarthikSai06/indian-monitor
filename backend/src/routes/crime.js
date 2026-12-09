const express = require('express');
const router = express.Router();
const { getNews } = require('../services/rssFetcher');
const { classifyArticle } = require('../services/newsClassifier');

const CRIME_PATTERNS = {
  'Law & Order': /\b(police|arrest\w*|detain\w*|custody|fir|chargesheet|investigation|probe|enforcement|crackdown|raid\w*|seize\w*|patrol\w*|constable|inspector|dsp|commissioner|dgp|ips officer|crime branch|special cell|encounter|nabbed|apprehended)\b/i,
  'Crime Reports': /\b(murder\w*|robber\w*|theft|assault\w*|kidnap\w*|rape|gang\w*|burglary|loot|dacoity|homicide|stabbed|shot dead|body found|missing|abduct\w*|ransom|extortion|smuggl\w*|narcotics|contraband|trafficking|serial killer|crime scene|accused|lynching)\b/i,
  'Safety Alerts': /\b(alert|warning|advisory|danger|caution|emergency|rescue|evacuat\w*|disaster|flood\w*|explosion|blast|bomb|threat|hoax call|stampede|lockdown|curfew|section 144|prohibitory orders)\b/i,
  'Cyber Crime': /\b(cyber\w*|hack\w*|online fraud|phishing|scam\w*|ransomware|data breach|identity theft|malware|dark web|crypto fraud|digital arrest|upi fraud|bank fraud|sextortion|deepfake|ai fraud|loan app|whatsapp fraud|it act|cert-in)\b/i,
  'Justice Updates': /\b(court|supreme court|high court|verdict|judgment|bail|sentence\w*|convict\w*|acquit\w*|hearing|trial|petition|writ|bench|judge|tribunal|cji|nia|cbi|enforcement directorate|ncrb|prosecution|advocate|legal|judicial)\b/i,
  'Security Updates': /\b(security|terror\w*|militant\w*|naxal\w*|maoist|insurgent\w*|border|bsf|crpf|cisf|nsg|paramilitary|ceasefire|infiltration|intelligence|surveillance|weapon|ammunition|ied|grenade|separatist|national security|uapa|anti-terror|counter-terror|espionage)\b/i,
};

const HIGH_PRIORITY_RE = /\b(murder\w*|killed|terror\w*|bomb|blast|rape|riot\w*|shot dead|fatal|explosion|emergency|stampede|lynching|encounter|militant\w*|hostage|massacre)\b/i;
const MEDIUM_PRIORITY_RE = /\b(arrest\w*|robber\w*|fraud|scam\w*|kidnap\w*|assault\w*|smuggl\w*|narcotics|burglary|threat|accident|crash|gang|extortion|missing|abduct\w*|cyber\w*|cbi|nia)\b/i;

function detectCrimeCategory(text) {
  let bestCat = 'Crime Reports';
  let bestHits = 0;

  for (const [cat, regex] of Object.entries(CRIME_PATTERNS)) {
    const matches = text.match(new RegExp(regex.source, 'gi'));
    const hits = matches ? matches.length : 0;
    if (hits > bestHits) {
      bestHits = hits;
      bestCat = cat;
    }
  }
  return bestCat;
}

function detectPriority(text) {
  if (HIGH_PRIORITY_RE.test(text)) return 'high';
  if (MEDIUM_PRIORITY_RE.test(text)) return 'medium';
  return 'low';
}

function enrichCrimeArticle(article) {
  const base = classifyArticle(article);
  const text = `${base.title || ''} ${base.description || ''}`;
  const isCrime = Object.values(CRIME_PATTERNS).some((re) => re.test(text));

  return {
    ...base,
    crimeCategory: detectCrimeCategory(text),
    priority: detectPriority(text),
    shortDescription:
      base.summary ||
      (base.description?.length > 200 ? `${base.description.slice(0, 200)}…` : base.description || ''),
    date: base.pubDate,
    _isCrime: isCrime,
  };
}

// GET /api/crime?category=all&page=1&search=
router.get('/', (req, res) => {
  const filterCat = req.query.category || 'all';
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(req.query.limit, 10) || 30));
  const search = (req.query.search || '').trim().toLowerCase();
  const filterState = (req.query.state || '').trim().toLowerCase();
  const filterPriority = req.query.priority || '';

  const result = getNews('crime', 1, 200);
  const allClassified = (result.articles || []).map(enrichCrimeArticle).filter((a) => a._isCrime);

  const stats = {
    all: allClassified.length,
    'Law & Order': 0,
    'Crime Reports': 0,
    'Safety Alerts': 0,
    'Cyber Crime': 0,
    'Justice Updates': 0,
    'Security Updates': 0,
  };
  const priorityStats = { high: 0, medium: 0, low: 0 };

  for (const a of allClassified) {
    stats[a.crimeCategory] = (stats[a.crimeCategory] || 0) + 1;
    priorityStats[a.priority] = (priorityStats[a.priority] || 0) + 1;
  }

  let articles = allClassified;
  if (filterCat && filterCat !== 'all') {
    articles = articles.filter((a) => a.crimeCategory === filterCat);
  }
  if (filterState) {
    articles = articles.filter((a) => a.state?.toLowerCase().includes(filterState));
  }
  if (filterPriority) {
    articles = articles.filter((a) => a.priority === filterPriority);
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
  const paged = articles.slice(start, start + limit).map(({ _isCrime, ...clean }) => clean);

  res.json({
    articles: paged,
    total: articles.length,
    page,
    hasMore: start + limit < articles.length,
    stats,
    priorityStats,
  });
});

module.exports = router;
