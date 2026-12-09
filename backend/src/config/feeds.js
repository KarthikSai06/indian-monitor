// Audited & Verified Live Indian News RSS Feeds (0 broken/403 sources)
const FEEDS = {
  national: [
    { url: 'https://feeds.feedburner.com/ndtvnews-top-stories', source: 'NDTV' },
    { url: 'https://www.thehindu.com/news/feeder/default.rss', source: 'The Hindu' },
    { url: 'https://indianexpress.com/section/india/feed/', source: 'Indian Express' },
    { url: 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml', source: 'Hindustan Times' },
    { url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms', source: 'TOI National' },
    { url: 'https://www.indiatoday.in/rss/home', source: 'India Today' },
    { url: 'https://www.deccanherald.com/rss/india.rss', source: 'Deccan Herald' },
    { url: 'https://www.livemint.com/rss/news', source: 'Livemint News' },
    { url: 'https://www.freepressjournal.in/stories.rss', source: 'Free Press Journal' },
    { url: 'https://feeds.feedburner.com/ScrollinArticles.rss', source: 'Scroll.in' },
    { url: 'https://www.indiatvnews.com/rssnews/topstory.xml', source: 'India TV' },
    { url: 'https://zeenews.india.com/rss/india-national-news.xml', source: 'Zee News India' },
    { url: 'https://www.abplive.com/news/india/feed', source: 'ABP Live' },
    { url: 'https://www.oneindia.com/rss/news-india-fb.xml', source: 'OneIndia' },
  ],

  tamilnadu: [
    { url: 'https://www.thehindu.com/news/national/tamil-nadu/feeder/default.rss', source: 'The Hindu TN' },
    { url: 'https://indianexpress.com/section/cities/chennai/feed/', source: 'Indian Express Chennai' },
    { url: 'https://timesofindia.indiatimes.com/city/chennai/rssfeedstopstories.cms', source: 'TOI Chennai' },
  ],

  karnataka: [
    { url: 'https://www.thehindu.com/news/national/karnataka/feeder/default.rss', source: 'The Hindu Karnataka' },
    { url: 'https://indianexpress.com/section/cities/bangalore/feed/', source: 'Indian Express Bengaluru' },
    { url: 'https://timesofindia.indiatimes.com/city/bangalore/rssfeedstopstories.cms', source: 'TOI Bengaluru' },
    { url: 'https://starofmysore.com/feed/', source: 'Star of Mysore' },
  ],

  maharashtra: [
    { url: 'https://indianexpress.com/section/cities/mumbai/feed/', source: 'Indian Express Mumbai' },
    { url: 'https://timesofindia.indiatimes.com/city/mumbai/rssfeedstopstories.cms', source: 'TOI Mumbai' },
    { url: 'https://www.thehindu.com/news/national/maharashtra/feeder/default.rss', source: 'The Hindu Maharashtra' },
  ],

  gujarat: [
    { url: 'https://indianexpress.com/section/cities/ahmedabad/feed/', source: 'Indian Express Ahmedabad' },
    { url: 'https://timesofindia.indiatimes.com/city/ahmedabad/rssfeedstopstories.cms', source: 'TOI Ahmedabad' },
  ],

  rajasthan: [
    { url: 'https://timesofindia.indiatimes.com/city/jaipur/rssfeedstopstories.cms', source: 'TOI Jaipur' },
    { url: 'https://news.google.com/rss/search?q=Rajasthan+Jaipur+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Rajasthan' },
  ],

  'uttar-pradesh': [
    { url: 'https://indianexpress.com/section/cities/lucknow/feed/', source: 'Indian Express Lucknow' },
    { url: 'https://timesofindia.indiatimes.com/city/lucknow/rssfeedstopstories.cms', source: 'TOI Lucknow' },
    { url: 'https://www.thehindu.com/news/national/uttar-pradesh/feeder/default.rss', source: 'The Hindu UP' },
  ],

  'madhya-pradesh': [
    { url: 'https://timesofindia.indiatimes.com/city/bhopal/rssfeedstopstories.cms', source: 'TOI Bhopal' },
    { url: 'https://www.thehindu.com/news/national/madhya-pradesh/feeder/default.rss', source: 'The Hindu MP' },
  ],

  'west-bengal': [
    { url: 'https://indianexpress.com/section/cities/kolkata/feed/', source: 'Indian Express Kolkata' },
    { url: 'https://timesofindia.indiatimes.com/city/kolkata/rssfeedstopstories.cms', source: 'TOI Kolkata' },
    { url: 'https://www.thehindu.com/news/national/west-bengal/feeder/default.rss', source: 'The Hindu WB' },
  ],

  kerala: [
    { url: 'https://www.thehindu.com/news/national/kerala/feeder/default.rss', source: 'The Hindu Kerala' },
    { url: 'https://timesofindia.indiatimes.com/city/thiruvananthapuram/rssfeedstopstories.cms', source: 'TOI Thiruvananthapuram' },
  ],

  telangana: [
    { url: 'https://www.thehindu.com/news/national/telangana/feeder/default.rss', source: 'The Hindu Telangana' },
    { url: 'https://indianexpress.com/section/cities/hyderabad/feed/', source: 'Indian Express Hyderabad' },
    { url: 'https://timesofindia.indiatimes.com/city/hyderabad/rssfeedstopstories.cms', source: 'TOI Hyderabad' },
    { url: 'https://telanganatoday.com/feed', source: 'Telangana Today' },
    { url: 'https://www.siasat.com/feed/', source: 'Siasat Daily' },
  ],

  punjab: [
    { url: 'https://indianexpress.com/section/cities/chandigarh/feed/', source: 'Indian Express Chandigarh' },
    { url: 'https://timesofindia.indiatimes.com/city/chandigarh/rssfeedstopstories.cms', source: 'TOI Chandigarh' },
  ],

  haryana: [
    { url: 'https://indianexpress.com/section/cities/chandigarh/feed/', source: 'Indian Express Chandigarh' },
    { url: 'https://timesofindia.indiatimes.com/city/chandigarh/rssfeedstopstories.cms', source: 'TOI Chandigarh' },
  ],

  bihar: [
    { url: 'https://timesofindia.indiatimes.com/city/patna/rssfeedstopstories.cms', source: 'TOI Patna' },
    { url: 'https://news.google.com/rss/search?q=Bihar+Patna+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Bihar' },
  ],

  odisha: [
    { url: 'https://timesofindia.indiatimes.com/city/bhubaneswar/rssfeedstopstories.cms', source: 'TOI Bhubaneswar' },
    { url: 'https://www.thehindu.com/news/national/odisha/feeder/default.rss', source: 'The Hindu Odisha' },
    { url: 'https://www.odishatv.in/feed', source: 'OdishaTV' },
  ],

  assam: [
    { url: 'https://timesofindia.indiatimes.com/city/guwahati/rssfeedstopstories.cms', source: 'TOI Guwahati' },
    { url: 'https://indianexpress.com/section/north-east-india/assam/feed/', source: 'Indian Express Assam' },
    { url: 'https://assamtribune.com/feed', source: 'Assam Tribune' },
  ],

  jharkhand: [
    { url: 'https://timesofindia.indiatimes.com/city/ranchi/rssfeedstopstories.cms', source: 'TOI Ranchi' },
  ],

  himachal: [
    { url: 'https://timesofindia.indiatimes.com/city/shimla/rssfeedstopstories.cms', source: 'TOI Shimla' },
  ],

  uttarakhand: [
    { url: 'https://timesofindia.indiatimes.com/city/dehradun/rssfeedstopstories.cms', source: 'TOI Dehradun' },
  ],

  delhi: [
    { url: 'https://indianexpress.com/section/cities/delhi/feed/', source: 'Indian Express Delhi' },
    { url: 'https://timesofindia.indiatimes.com/city/delhi/rssfeedstopstories.cms', source: 'TOI Delhi' },
    { url: 'https://www.thehindu.com/news/cities/Delhi/feeder/default.rss', source: 'The Hindu Delhi' },
  ],

  'north-east': [
    { url: 'https://indianexpress.com/section/north-east-india/feed/', source: 'Indian Express North East' },
    { url: 'https://www.eastmojo.com/feed/', source: 'EastMojo' },
    { url: 'https://timesofindia.indiatimes.com/city/guwahati/rssfeedstopstories.cms', source: 'TOI Guwahati NE' },
  ],

  goa: [
    { url: 'https://www.navhindtimes.in/feed/', source: 'Navhind Times' },
    { url: 'https://news.google.com/rss/search?q=Goa+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Goa' },
  ],

  jammu: [
    { url: 'https://www.greaterkashmir.com/feed/', source: 'Greater Kashmir' },
    { url: 'https://news.google.com/rss/search?q=Jammu+and+Kashmir+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News J&K' },
  ],

  nagaland: [
    { url: 'https://www.morungexpress.com/feed', source: 'Morung Express' },
    { url: 'https://news.google.com/rss/search?q=Nagaland+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Nagaland' },
  ],

  andaman: [{ url: 'https://news.google.com/rss/search?q=Andaman+and+Nicobar+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Andaman' }],
  andhra: [
    { url: 'https://timesofindia.indiatimes.com/city/amaravati/rssfeedstopstories.cms', source: 'TOI AP' },
    { url: 'https://news.google.com/rss/search?q=Andhra+Pradesh+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News AP' },
  ],
  arunachal: [{ url: 'https://news.google.com/rss/search?q=Arunachal+Pradesh+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Arunachal' }],
  chandigarh: [{ url: 'https://news.google.com/rss/search?q=Chandigarh+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Chandigarh' }],
  chhattisgarh: [{ url: 'https://news.google.com/rss/search?q=Chhattisgarh+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Chhattisgarh' }],
  dadra: [{ url: 'https://news.google.com/rss/search?q=Dadra+and+Nagar+Haveli+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Dadra' }],
  ladakh: [{ url: 'https://news.google.com/rss/search?q=Ladakh+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Ladakh' }],
  lakshadweep: [{ url: 'https://news.google.com/rss/search?q=Lakshadweep+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Lakshadweep' }],
  manipur: [{ url: 'https://news.google.com/rss/search?q=Manipur+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Manipur' }],
  meghalaya: [{ url: 'https://news.google.com/rss/search?q=Meghalaya+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Meghalaya' }],
  mizoram: [{ url: 'https://news.google.com/rss/search?q=Mizoram+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Mizoram' }],
  puducherry: [{ url: 'https://news.google.com/rss/search?q=Puducherry+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Puducherry' }],
  sikkim: [{ url: 'https://news.google.com/rss/search?q=Sikkim+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Sikkim' }],
  tripura: [{ url: 'https://news.google.com/rss/search?q=Tripura+News&hl=en-IN&gl=IN&ceid=IN:en', source: 'Google News Tripura' }],

  economy: [
    { url: 'https://economictimes.indiatimes.com/rssfeedstopstories.cms', source: 'Economic Times' },
    { url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms', source: 'ET Markets' },
    { url: 'https://www.thehindu.com/business/feeder/default.rss', source: 'The Hindu Business' },
    { url: 'https://www.thehindubusinessline.com/news/feeder/default.rss', source: 'Business Line' },
    { url: 'https://www.livemint.com/rss/markets', source: 'Livemint Markets' },
    { url: 'https://www.hindustantimes.com/feeds/rss/business/rssfeed.xml', source: 'HT Business' },
    { url: 'https://yourstory.com/feed', source: 'YourStory' },
  ],

  entertainment: [
    { url: 'https://feeds.feedburner.com/ndtvmovies-latest', source: 'NDTV Movies' },
    { url: 'https://www.hindustantimes.com/feeds/rss/entertainment/rssfeed.xml', source: 'HT Entertainment' },
    { url: 'https://indianexpress.com/section/entertainment/feed/', source: 'Indian Express Entertainment' },
    { url: 'https://www.thehindu.com/entertainment/feeder/default.rss', source: 'The Hindu Entertainment' },
    { url: 'https://timesofindia.indiatimes.com/rssfeeds/1081479906.cms', source: 'TOI Entertainment' },
    { url: 'https://www.bollywoodhungama.com/rss/news.xml', source: 'Bollywood Hungama' },
  ],

  sports: [
    { url: 'https://www.espncricinfo.com/rss/content/story/feeds/6.xml', source: 'ESPNcricinfo India' },
    { url: 'https://feeds.feedburner.com/ndtvsports-latest', source: 'NDTV Sports' },
    { url: 'https://www.thehindu.com/sport/feeder/default.rss', source: 'The Hindu Sport' },
    { url: 'https://www.hindustantimes.com/feeds/rss/sports/rssfeed.xml', source: 'HT Sports' },
    { url: 'https://indianexpress.com/section/sports/feed/', source: 'Indian Express Sports' },
    { url: 'https://timesofindia.indiatimes.com/rssfeeds/4719148.cms', source: 'TOI Sports' },
  ],

  currentaffairs: [
    { url: 'https://www.livemint.com/rss/politics', source: 'Livemint Politics' },
    { url: 'https://www.thehindu.com/opinion/editorial/feeder/default.rss', source: 'The Hindu Editorial' },
    { url: 'https://www.thehindu.com/news/international/feeder/default.rss', source: 'The Hindu World' },
    { url: 'https://indianexpress.com/section/opinion/feed/', source: 'Indian Express Opinion' },
  ],

  technology: [
    { url: 'https://feeds.feedburner.com/ndtvgadgets-latest', source: 'NDTV Gadgets' },
    { url: 'https://indianexpress.com/section/technology/feed/', source: 'Indian Express Tech' },
    { url: 'https://www.thehindu.com/sci-tech/technology/feeder/default.rss', source: 'The Hindu Tech' },
    { url: 'https://www.thehindu.com/sci-tech/science/feeder/default.rss', source: 'The Hindu Science' },
    { url: 'https://www.hindustantimes.com/feeds/rss/technology/rssfeed.xml', source: 'HT Tech' },
    { url: 'https://www.livemint.com/rss/technology', source: 'Livemint Tech' },
    { url: 'https://www.indiatoday.in/rss/1206550', source: 'India Today Tech' },
    { url: 'https://timesofindia.indiatimes.com/rssfeeds/66949542.cms', source: 'TOI Tech' },
    { url: 'https://inc42.com/feed/', source: 'Inc42' },
    { url: 'https://www.medianama.com/feed/', source: 'MediaNama' },
  ],

  defence: [
    { url: 'https://www.livefistdefence.com/feed', source: 'Livefist Defence' },
    { url: 'https://bharatshakti.in/feed/', source: 'BharatShakti' },
    { url: 'https://www.indiandefensenews.in/feeds/posts/default?alt=rss', source: 'Indian Defense News' },
    { url: 'https://www.eurasiantimes.com/feed/', source: 'EurAsian Times' },
    { url: 'https://news.google.com/rss/search?q=Indian+Army+OR+IAF+OR+DRDO+OR+ISRO+OR+Defence&hl=en-IN&gl=IN&ceid=IN:en', source: 'Defence Wire' },
    { url: 'https://news.google.com/rss/search?q=ISRO+OR+DRDO+OR+Indian+Navy+OR+Indian+Air+Force&hl=en-IN&gl=IN&ceid=IN:en', source: 'Space & Force Desk' },
  ],

  crime: [
    { url: 'https://www.barandbench.com/feed', source: 'Bar & Bench' },
    { url: 'https://www.scconline.com/blog/feed/', source: 'SCC Online' },
    { url: 'https://www.scobserver.in/feed/', source: 'SC Observer' },
    { url: 'https://news.google.com/rss/search?q=India+Police+OR+Supreme+Court+OR+Cyber+Crime&hl=en-IN&gl=IN&ceid=IN:en', source: 'Law & Crime Desk' },
    { url: 'https://news.google.com/rss/search?q=CBI+OR+ED+raid+OR+High+Court+India+crime&hl=en-IN&gl=IN&ceid=IN:en', source: 'Enforcement & Courts' },
  ],

  education: [
    { url: 'https://indianexpress.com/section/education/feed/', source: 'Indian Express Education' },
    { url: 'https://www.hindustantimes.com/feeds/rss/education/rssfeed.xml', source: 'HT Education' },
    { url: 'https://www.indiatoday.in/rss/1206544', source: 'India Today Education' },
    { url: 'https://timesofindia.indiatimes.com/rssfeeds/913168846.cms', source: 'TOI Education' },
    { url: 'https://www.thehindu.com/education/feeder/default.rss', source: 'The Hindu Education' },
    { url: 'https://news.google.com/rss/search?q=UPSC+OR+NEET+OR+JEE+OR+CBSE+OR+UGC+India&hl=en-IN&gl=IN&ceid=IN:en', source: 'Exams & UGC Wire' },
    { url: 'https://news.google.com/rss/search?q=India+scholarship+fellowship+application&hl=en-IN&gl=IN&ceid=IN:en', source: 'Scholarships Desk' },
    { url: 'https://news.google.com/rss/search?q=India+UPSC+OR+SSC+OR+IBPS+recruitment+result&hl=en-IN&gl=IN&ceid=IN:en', source: 'Jobs & Results Wire' },
    { url: 'https://news.google.com/rss/search?q=India+SWAYAM+OR+NPTEL+OR+CBSE+sample+paper+OR+answer+key&hl=en-IN&gl=IN&ceid=IN:en', source: 'Learning & PYQ Desk' },
  ],
};

module.exports = FEEDS;
