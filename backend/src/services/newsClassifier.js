const TOPIC_RULES = {
  Defence: {
    terms: [
      'defence', 'defense', 'indian army', 'indian navy', 'indian air force', 'iaf', 'drdo',
      'isro', 'missile', 'rafale', 'tejas', 'submarine', 'aircraft carrier', 'ins vikrant',
      'loc', 'lac', 'border', 'bsf', 'crpf', 'brahmos', 'agni', 'military', 'army chief',
      'fighter jet', 'ladakh border', 'ceasefire', 'galwan', 'arunachal border',
    ],
    weight: 1.2,
  },
  Crime: {
    terms: [
      'police', 'arrest', 'arrested', 'murder', 'killed', 'robbery', 'theft', 'fraud', 'scam',
      'cyber crime', 'cybercrime', 'phishing', 'digital arrest', 'ed raid', 'cbi', 'nia',
      'supreme court', 'high court', 'bail', 'verdict', 'chargesheet', 'fir', 'accused',
      'smuggling', 'narcotics', 'kidnap', 'rape', 'assault', 'custody', 'enforcement directorate',
    ],
    weight: 1.15,
  },
  Economy: {
    terms: [
      'rbi', 'sensex', 'nifty', 'nse', 'bse', 'stock', 'market', 'rupee', 'inflation', 'cpi',
      'gdp', 'budget', 'gst', 'tax', 'ipo', 'fdi', 'export', 'import', 'tariff', 'repo rate',
      'bank', 'sebi', 'mutual fund', 'economy', 'fiscal', 'startup funding', 'valuation', 'forex',
    ],
    weight: 1.05,
  },
  Technology: {
    terms: [
      'ai', 'artificial intelligence', 'semiconductor', 'chip', 'isro', '5g', 'telecom', 'startup',
      'tech', 'software', 'google', 'apple', 'microsoft', 'meta', 'openai', 'cybersecurity',
      'data privacy', 'smartphone', 'gadget', 'upi', 'digital public', 'ev', 'electric vehicle',
      'robotics', 'space', 'quantum', 'fintech', 'saas',
    ],
    weight: 1.0,
  },
  Education: {
    terms: [
      'upsc', 'neet', 'jee', 'cuet', 'gate', 'ssc', 'cbsc', 'cbse', 'icse', 'ncert', 'ugc',
      'aicte', 'nta', 'exam', 'result', 'admit card', 'cutoff', 'cut-off', 'merit list',
      'scholarship', 'university', 'college', 'iit', 'iim', 'nit', 'aiims', 'admission',
      'recruitment', 'syllabus', 'student',
    ],
    weight: 1.1,
  },
  Sports: {
    terms: [
      'cricket', 'ipl', 'bcci', 'icc', 'test match', 'odi', 't20', 'virat kohli', 'rohit sharma',
      'bumrah', 'football', 'isl', 'badminton', 'chess', 'gukesh', 'olympics', 'athletics',
      'hockey', 'kabaddi', 'neeraj chopra', 'world cup', 'tournament', 'wicket', 'century',
    ],
    weight: 1.05,
  },
  Entertainment: {
    terms: [
      'bollywood', 'tollywood', 'kollywood', 'cinema', 'movie', 'film', 'box office', 'trailer',
      'teaser', 'actor', 'actress', 'ott', 'netflix', 'prime video', 'oscar', 'music', 'album',
      'concert', 'director', 'shah rukh', 'salman', 'rajinikanth', 'prabhas', 'allu arjun',
    ],
    weight: 1.0,
  },
  Weather: {
    terms: [
      'imd', 'monsoon', 'cyclone', 'heatwave', 'rainfall', 'heavy rain', 'flood', 'landslide',
      'thunderstorm', 'fog', 'cold wave', 'temperature', 'weather', 'hailstorm', 'cloudburst',
    ],
    weight: 1.15,
  },
  Politics: {
    terms: [
      'parliament', 'lok sabha', 'rajya sabha', 'prime minister', 'modi', 'cabinet', 'election',
      'election commission', 'eci', 'bjp', 'congress', 'aap', 'chief minister', 'governor',
      'bill passed', 'ordinance', 'manifesto', 'assembly', 'poll', 'diplomacy', 'summit',
    ],
    weight: 1.0,
  },
}

const STATE_PATTERNS = [
  ['andhra pradesh', ['andhra pradesh', 'amaravati', 'visakhapatnam', 'vijayawada', 'tirupati', 'guntur']],
  ['arunachal pradesh', ['arunachal pradesh', 'itanagar', 'tawang']],
  ['assam', ['assam', 'guwahati', 'dibrugarh', 'silchar', 'kaziranga']],
  ['bihar', ['bihar', 'patna', 'gaya', 'muzaffarpur', 'bhagalpur']],
  ['chhattisgarh', ['chhattisgarh', 'raipur', 'bilaspur', 'bastar']],
  ['delhi', ['delhi', 'new delhi', 'ncr', 'dwarka', 'rohini']],
  ['goa', ['goa', 'panaji', 'margao', 'vasco']],
  ['gujarat', ['gujarat', 'ahmedabad', 'surat', 'vadodara', 'rajkot', 'gandhinagar', 'gift city']],
  ['haryana', ['haryana', 'gurugram', 'gurgaon', 'faridabad', 'panipat', 'ambala']],
  ['himachal pradesh', ['himachal', 'shimla', 'manali', 'dharamshala', 'kullu']],
  ['jammu & kashmir', ['jammu', 'kashmir', 'srinagar', 'pulwama', 'baramulla']],
  ['jharkhand', ['jharkhand', 'ranchi', 'jamshedpur', 'dhanbad']],
  ['karnataka', ['karnataka', 'bengaluru', 'bangalore', 'mysuru', 'mysore', 'mangaluru', 'hubballi']],
  ['kerala', ['kerala', 'kochi', 'thiruvananthapuram', 'kozhikode', 'wayanad', 'thrissur']],
  ['ladakh', ['ladakh', 'leh', 'kargil']],
  ['madhya pradesh', ['madhya pradesh', 'bhopal', 'indore', 'gwalior', 'jabalpur', 'ujjain']],
  ['maharashtra', ['maharashtra', 'mumbai', 'pune', 'nagpur', 'thane', 'nashik', 'aurangabad']],
  ['manipur', ['manipur', 'imphal']],
  ['meghalaya', ['meghalaya', 'shillong']],
  ['mizoram', ['mizoram', 'aizawl']],
  ['nagaland', ['nagaland', 'kohima', 'dimapur']],
  ['odisha', ['odisha', 'bhubaneswar', 'cuttack', 'puri', 'rourkela']],
  ['punjab', ['punjab', 'amritsar', 'ludhiana', 'jalandhar', 'patiala', 'chandigarh']],
  ['rajasthan', ['rajasthan', 'jaipur', 'jodhpur', 'udaipur', 'kota', 'ajmer']],
  ['sikkim', ['sikkim', 'gangtok']],
  ['tamil nadu', ['tamil nadu', 'chennai', 'coimbatore', 'madurai', 'trichy', 'salem']],
  ['telangana', ['telangana', 'hyderabad', 'warangal', 'nizamabad', 'secunderabad']],
  ['tripura', ['tripura', 'agartala']],
  ['uttar pradesh', ['uttar pradesh', 'lucknow', 'varanasi', 'kanpur', 'agra', 'noida', 'prayagraj']],
  ['uttarakhand', ['uttarakhand', 'dehradun', 'haridwar', 'rishikesh', 'nainital']],
  ['west bengal', ['west bengal', 'kolkata', 'howrah', 'darjeeling', 'siliguri', 'durgapur']],
]

const NEGATIVE_TERMS = [
  'killed', 'murder', 'crash', 'dead', 'death', 'flood', 'cyclone', 'scam', 'fraud', 'arrested',
  'attack', 'terror', 'blast', 'explosion', 'riot', 'crisis', 'collapse', 'injured', 'warning',
  'alert', 'loss', 'slump', 'fall', 'plunge', 'shortage', 'fire',
]

const POSITIVE_TERMS = [
  'launch', 'launched', 'record', 'wins', 'won', 'growth', 'surge', 'rally', 'approval',
  'approved', 'breakthrough', 'boost', 'inaugurated', 'reform', 'relief', 'medal', 'historic',
  'scholarship', 'investment', 'partnership', 'opens', 'cleared',
]

const CRITICAL_TERMS = [
  'breaking', 'red alert', 'cyclone', 'earthquake', 'tsunami', 'terror', 'blast', 'supreme court',
  'rbi', 'budget', 'isro launch', 'union cabinet', 'election commission', 'national emergency',
]

const FEED_CATEGORY_PRIOR = {
  economy: 'Economy',
  entertainment: 'Entertainment',
  sports: 'Sports',
  currentaffairs: 'Politics',
  technology: 'Technology',
  defence: 'Defence',
  crime: 'Crime',
  education: 'Education',
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function compileRules() {
  const compiled = {}
  for (const [category, cfg] of Object.entries(TOPIC_RULES)) {
    compiled[category] = {
      weight: cfg.weight,
      patterns: cfg.terms.map((term) => ({
        term,
        re: new RegExp(`\\b${escapeRegex(term)}\\b`, 'i'),
      })),
    }
  }
  return compiled
}

const COMPILED_RULES = compileRules()
const NEGATIVE_RES = NEGATIVE_TERMS.map((t) => new RegExp(`\\b${escapeRegex(t)}\\b`, 'i'))
const POSITIVE_RES = POSITIVE_TERMS.map((t) => new RegExp(`\\b${escapeRegex(t)}\\b`, 'i'))
const CRITICAL_RES = CRITICAL_TERMS.map((t) => new RegExp(`\\b${escapeRegex(t)}\\b`, 'i'))

const STATE_REGEX_LIST = STATE_PATTERNS.map(([canonical, aliases]) => ({
  state: canonical.replace(/\b\w/g, (c) => c.toUpperCase()).replace('& K', '& K'),
  res: aliases.map((a) => new RegExp(`\\b${escapeRegex(a)}\\b`, 'i')),
}))

function cleanHtml(raw = '') {
  return String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

function classifyArticle(article) {
  const title = cleanHtml(article.title || '')
  const description = cleanHtml(article.description || '')
  const combined = `${title} ${description}`

  const scores = {}
  const matchedTags = []

  const priorCat = FEED_CATEGORY_PRIOR[article.feedCategory]
  if (priorCat) {
    scores[priorCat] = 0.8
  }

  for (const [category, rule] of Object.entries(COMPILED_RULES)) {
    let score = scores[category] || 0
    for (const { term, re } of rule.patterns) {
      const inTitle = re.test(title)
      const inDesc = !inTitle && re.test(description)
      if (inTitle || inDesc) {
        score += (inTitle ? 2.5 : 1.0) * rule.weight
        if (matchedTags.length < 5 && !matchedTags.includes(term)) {
          matchedTags.push(term)
        }
      }
    }
    if (score > 0) scores[category] = score
  }

  let bestCategory = priorCat || 'National'
  let bestScore = 0
  for (const [cat, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score
      bestCategory = cat
    }
  }

  let detectedState = 'India'
  for (const item of STATE_REGEX_LIST) {
    if (item.res.some((re) => re.test(title))) {
      detectedState = item.state
      break
    }
  }
  if (detectedState === 'India') {
    for (const item of STATE_REGEX_LIST) {
      if (item.res.some((re) => re.test(description))) {
        detectedState = item.state
        break
      }
    }
  }

  let posCount = 0
  let negCount = 0
  for (const re of POSITIVE_RES) {
    if (re.test(combined)) posCount++
  }
  for (const re of NEGATIVE_RES) {
    if (re.test(combined)) negCount++
  }

  const sentiment = negCount > posCount ? 'negative' : posCount > negCount ? 'positive' : 'neutral'

  let importance = 3
  if (CRITICAL_RES.some((re) => re.test(title))) {
    importance = 5
  } else if (bestScore >= 4.5 || negCount >= 2 || posCount >= 2) {
    importance = 4
  } else if (!title || title.length < 25) {
    importance = 2
  }

  const cleanTags = matchedTags
    .slice(0, 3)
    .map((tag) => tag.replace(/\b\w/g, (c) => c.toUpperCase()))

  return {
    ...article,
    title,
    description,
    summary: article.summary || (description ? description.slice(0, 220) : null),
    category: bestCategory,
    state: article.state || detectedState,
    sentiment,
    importance,
    tags: cleanTags,
  }
}

module.exports = { classifyArticle, cleanHtml }
