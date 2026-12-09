import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GlassButton } from '../components/liquid-glass/glass-button'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '../components/liquid-glass/glass-dialog'
import { Badge } from '../components/ui/badge'
import { fetchHolidays, translateBatch } from '../lib/api'
import useStore from '../store/useStore'

const FESTIVALS = [
  {
    state: 'Karnataka',
    festival: 'Mysuru Dasara',
    month: 'Oct',
    emoji: '🐘',
    color: '#FF6600',
    desc: 'Grand 10-day celebration with the iconic elephant procession through Mysuru streets.',
    fullDesc:
      'Mysuru Dasara is one of the most spectacular festivals in India, celebrated over 10 days in October. The Mysore Palace is illuminated with 100,000 bulbs every evening. The grand finale features a golden howdah on a caparisoned elephant carrying the idol of Goddess Chamundeshwari through the streets of Mysuru in a procession called Jamboo Savari.',
    traditions: [
      'Elephant Procession (Jamboo Savari)',
      'Palace Illumination (1 lakh lights)',
      'Dasara Torch Procession at night',
      'Lavish cultural programs & concerts',
      'Wrestlers Tournament (Garadi tradition)',
      'Flower Show at Doddakere Maidan',
    ],
    highlights: [
      'Mysore Palace lit up with 1,00,000 bulbs',
      'Caparisoned elephant carries 750kg golden howdah',
      'UNESCO Cultural Heritage of humanity',
      'Attracts 6 million+ visitors every year',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Mysore_palace_illuminated.jpg/1280px-Mysore_palace_illuminated.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Jamboo_Savari_procession_-_Mysore_Dasara_2009.jpg/1280px-Jamboo_Savari_procession_-_Mysore_Dasara_2009.jpg',
    ],
  },
  {
    state: 'Kerala',
    festival: 'Onam',
    month: 'Aug',
    emoji: '🛶',
    color: '#22c55e',
    desc: 'Harvest festival with Vallam Kali boat race, pookalam flower art, and Onasadya feast.',
    fullDesc:
      "Onam is Kerala's biggest festival celebrated across 10 days during the Chingam month. It marks the homecoming of the legendary King Mahabali. The celebrations include the magnificent Vallamkali snake boat races on the Pampa river, intricate floral carpets called Pookalams, and the grand Onasadya feast with 26 dishes served on a banana leaf.",
    traditions: [
      'Pookalam (floral carpet designs)',
      'Vallam Kali (snake boat races)',
      'Onasadya - 26-dish feast on banana leaf',
      'Pulikali (Tiger dance)',
      'Thiruvathira Kali dance',
      'Onavillu archery tradition',
    ],
    highlights: [
      'Nehru Trophy Boat Race at Alappuzha',
      'Thrissur Pulikali with 200+ painted performers',
      'Largest boat race in Asia',
      'King Mahabali folklore celebrations',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Snake_boat_race_in_kerala.jpg/1280px-Snake_boat_race_in_kerala.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Pookalam_Onam.jpg/1280px-Pookalam_Onam.jpg',
    ],
  },
  {
    state: 'West Bengal',
    festival: 'Durga Puja',
    month: 'Oct',
    emoji: '🪔',
    color: '#e74c3c',
    desc: 'Grand pandals, dhunuchi dance, and immersion procession honoring Goddess Durga.',
    fullDesc:
      "Durga Puja is West Bengal's most important festival, lasting five days from Shashthi to Dashami. Massive artistic pandals (temporary temples) are constructed across Kolkata and Bengal, each with a unique theme. The celebration includes dhak drumbeats, sindoor khela on Dashami where women smear each other with vermilion, and the emotional visarjan (immersion) procession.",
    traditions: [
      'Pandal hopping (visiting artistic temporary temples)',
      'Dhunuchi dance with incense burners',
      'Sindoor Khela on Dashami',
      'Dhak drumming throughout nights',
      'Anjali offerings at dawn',
      'Bisarjan (idol immersion) procession',
    ],
    highlights: [
      '50,000+ pandals across West Bengal',
      'UNESCO Intangible Cultural Heritage since 2021',
      "One of the world's largest outdoor art installations",
      'Kolkata streets decorated for millions of visitors',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Durga_Puja_Pandal.jpg/1280px-Durga_Puja_Pandal.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Sindoor_Khela_Durga_Puja_%281%29.jpg/1280px-Sindoor_Khela_Durga_Puja_%281%29.jpg',
    ],
  },
  {
    state: 'Tamil Nadu',
    festival: 'Pongal',
    month: 'Jan',
    emoji: '🍚',
    color: '#f39c12',
    desc: 'Four-day harvest festival with boiling rice, Jallikattu bull-taming, and kolam art.',
    fullDesc:
      'Pongal is a four-day harvest festival celebrated in January. Thai Pongal is the main day when a clay pot is boiled with freshly harvested rice and jaggery outdoors, and people shout "Pongalo Pongal!" as it overflows. Mattu Pongal celebrates cattle, and Jallikattu bull-taming events are held across rural Tamil Nadu with thousands of participants and spectators.',
    traditions: [
      'Boiling pongal rice in clay pot outdoors',
      'Kolam (rangoli) at doorsteps',
      'Jallikattu bull-taming at Alanganallur',
      'Cattle decoration and Mattu Pongal',
      'Sugarcane and turmeric offerings',
      'Kanu Pongal — feeding birds',
    ],
    highlights: [
      'Alanganallur Jallikattu draws 50,000+ crowd',
      'Four-day festival of thanksgiving',
      'Ancient Dravidian tradition over 2000 years old',
      'UNESCO recognition sought for Jallikattu',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Pongal_festival_celebration.jpg/1280px-Pongal_festival_celebration.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Jallikattu.jpg/1280px-Jallikattu.jpg',
    ],
  },
  {
    state: 'Rajasthan',
    festival: 'Pushkar Camel Fair',
    month: 'Nov',
    emoji: '🐫',
    color: '#e67e22',
    desc: "World's largest camel fair with folk performances, races, and desert celebrations.",
    fullDesc:
      'The Pushkar Camel Fair is held annually near the sacred Pushkar Lake in Rajasthan. Over 50,000 camels, horses, and cattle are traded here during a week-long event. The fair is accompanied by folk music, Kalbeliya snake-charmer dances, turban tying competitions, mustache competitions, and ends with a full moon bath in the holy Pushkar lake.',
    traditions: [
      'Camel trading and decoration contests',
      'Camel races and camel beauty contests',
      'Kalbeliya folk dance performances',
      'Turban tying competitions',
      'Hot air balloon rides over fair grounds',
      'Holy dip in Pushkar Lake on Kartik Purnima',
    ],
    highlights: [
      '50,000+ camels gathered in one place',
      "One of the world's largest livestock fairs",
      'Attracts tourists from 60+ countries',
      'Full moon Kartik Purnima bath tradition',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/The_Pushkar_Camel_Fair%2C_Rajasthan%2C_India.jpg/1280px-The_Pushkar_Camel_Fair%2C_Rajasthan%2C_India.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Kalbeliya_Dance_Rajasthan.jpg/1280px-Kalbeliya_Dance_Rajasthan.jpg',
    ],
  },
  {
    state: 'Punjab',
    festival: 'Baisakhi',
    month: 'Apr',
    emoji: '💃',
    color: '#f1c40f',
    desc: 'Harvest festival marking Punjabi New Year with Bhangra, fairs, and langar.',
    fullDesc:
      'Baisakhi falls on April 13-14 and marks the Punjabi New Year and wheat harvest season. It also commemorates the formation of the Khalsa Panth in 1699 by Guru Gobind Singh. Massive Baisakhi melas (fairs) are held across Punjab with energetic Bhangra and Giddha performances, langar (community feast) at gurudwaras, and processions.',
    traditions: [
      'Bhangra and Giddha folk dance performances',
      'Nagar Kirtan religious procession',
      'Langar (community feast) at Gurudwaras',
      'Wheat harvesting celebrations',
      'Baisakhi melas and fairs',
      'Golden Temple celebrations in Amritsar',
    ],
    highlights: [
      'Massive celebrations at Golden Temple, Amritsar',
      'Origin of Khalsa Panth in 1699',
      'Biggest melas at Anandpur Sahib',
      'Bhangra competitions across villages',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Baisakhi_celebration.jpg/1280px-Baisakhi_celebration.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Bhangra_performance.jpg/1280px-Bhangra_performance.jpg',
    ],
  },
  {
    state: 'Gujarat',
    festival: 'Navratri',
    month: 'Oct',
    emoji: '🎶',
    color: '#9b59b6',
    desc: 'Nine nights of Garba and Dandiya Raas dance celebrating Goddess Durga.',
    fullDesc:
      "Gujarat's Navratri is the world's longest dance festival, lasting nine nights. Millions of people dressed in vibrant traditional attire perform Garba (circular dance around a central lamp) and Dandiya Raas (stick dance) in massive open-air venues. Ahmedabad, Vadodara, and Surat host the grandest events with internationally acclaimed performances.",
    traditions: [
      'Garba dance in circular formations',
      'Dandiya Raas stick dance',
      'Traditional chaniya choli attire',
      'Aarti of Goddess Durga nightly',
      'Fasting throughout the nine days',
      'Celebrity performances at large pandals',
    ],
    highlights: [
      "Guinness Record for world's largest dance event",
      'Millions participate across Gujarat',
      'Ahmedabad event draws international visitors',
      'Traditional and modern fusion performances',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Garba_Gujarat_Navratri.jpg/1280px-Garba_Gujarat_Navratri.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Dandiya_Raas_dance.jpg/1280px-Dandiya_Raas_dance.jpg',
    ],
  },
  {
    state: 'Maharashtra',
    festival: 'Ganesh Chaturthi',
    month: 'Sep',
    emoji: '🐘',
    color: '#e74c3c',
    desc: 'Grand Ganpati celebrations with massive idols, processions, and visarjan.',
    fullDesc:
      "Ganesh Chaturthi is Maharashtra's most beloved festival, celebrated for 10 days. Massive Ganpati idols are installed in homes, colonies, and large public pandals. The Lalbaugcha Raja in Mumbai draws millions of devotees. On the final day (Anant Chaturdashi), idols are carried in massive processions to be immersed in rivers or the sea amid dancing and music.",
    traditions: [
      'Ganpati idol installation at home and pandals',
      'Daily aarti morning and evening',
      'Modak (sweet) offerings to Ganesha',
      'Elaborate decoration of pandals',
      'Visarjan procession on Anant Chaturdashi',
      'Dhol-tasha percussion performances',
    ],
    highlights: [
      'Lalbaugcha Raja in Mumbai — 15 lakh daily visitors',
      '1.5 lakh idols in Mumbai alone',
      'Started by Lokmanya Tilak as a national movement in 1893',
      "Pune Kasba Ganpati is the city's Manacha Ganpati",
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Ganesh_Chaturthi_Mumbai.jpg/1280px-Ganesh_Chaturthi_Mumbai.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Ganpati_Visarjan_Mumbai.jpg/1280px-Ganpati_Visarjan_Mumbai.jpg',
    ],
  },
  {
    state: 'Bihar',
    festival: 'Chhath Puja',
    month: 'Nov',
    emoji: '🌅',
    color: '#FF9933',
    desc: 'Ancient Vedic worship of Sun God at river ghats with fasting and offerings.',
    fullDesc:
      'Chhath Puja is one of the most ancient festivals of India, dedicated to the Sun God Surya and Chhathi Maiya. It is celebrated over four days with rigorous fasting and ritual bathing. The main rituals involve standing in rivers at sunset and sunrise, offering fruits and sugarcane to the rising and setting sun. Millions gather at the Ganges ghats in Patna in a breathtaking spectacle.',
    traditions: [
      'Nahay Khay — ritual bath and single meal',
      'Kharna — fasting from sunrise to moonrise',
      'Sandhya Arghya — sunset offerings in river',
      'Usha Arghya — sunrise offerings',
      'Thekua and fruits as prasad offerings',
      'Carrying bamboo baskets with offerings',
    ],
    highlights: [
      'Millions gather at Patna Ganga ghats',
      'One of the most eco-friendly festivals',
      'No idol worship — direct sun worship',
      'Celebrated across North India, Nepal, and diaspora worldwide',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Chhath_Puja_Ganga_Ghat_Patna.jpg/1280px-Chhath_Puja_Ganga_Ghat_Patna.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Chhath_Puja_Offerings.jpg/1280px-Chhath_Puja_Offerings.jpg',
    ],
  },
  {
    state: 'Odisha',
    festival: 'Rath Yatra',
    month: 'Jul',
    emoji: '🛕',
    color: '#3498db',
    desc: "Lord Jagannath's chariot festival in Puri with massive wooden chariots.",
    fullDesc:
      "The Rath Yatra of Puri is one of the world's oldest and grandest chariot festivals, held every year in June or July. Three massive wooden chariots carrying Lord Jagannath, his brother Balabhadra, and sister Subhadra are pulled by thousands of devotees along the 3 km Grand Road to Gundicha Temple. The chariots are rebuilt every year from specific trees.",
    traditions: [
      'Pulling of three massive wooden chariots',
      'Chhera Panhara — King sweeps chariot floor',
      'Pahandi — deities brought to chariots in procession',
      'Chanting of Jagannath Bhajans',
      'Prasad (Mahaprasad) distribution',
      'Return journey (Bahuda Yatra) after 9 days',
    ],
    highlights: [
      'Chariot of Lord Jagannath is 45 feet tall',
      'Over a million devotees pull the chariots',
      "One of India's 12 Jyotirlinga equivalents in importance",
      'Chariot wood sourced from specific forests of Odisha',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/Puri_Rath_Yatra_Odisha.jpg/1280px-Puri_Rath_Yatra_Odisha.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Jagannath_Temple_Puri_India.jpg/1280px-Jagannath_Temple_Puri_India.jpg',
    ],
  },
  {
    state: 'Nagaland',
    festival: 'Hornbill Festival',
    month: 'Dec',
    emoji: '🦅',
    color: '#d63031',
    desc: '"Festival of Festivals" showcasing all 17 Naga tribes\' traditions at Kisama.',
    fullDesc:
      'The Hornbill Festival, held every December at the Naga Heritage Village in Kisama, is called the "Festival of Festivals". It showcases the rich traditions of all 17 Naga tribes including their warrior dances, folk songs, traditional sports like wrestling and archery, handloom weaving, and unique cuisine. It also includes a Hornbill International Rock Music Contest.',
    traditions: [
      'Traditional Naga warrior dances',
      'Naga folk songs and chanting',
      'Indigenous sports — wrestling, archery, log pulling',
      'Naga food festivals with smoked pork and rice beer',
      'Handloom and handicraft exhibitions',
      'Hornbill International Rock Music Concert',
    ],
    highlights: [
      'All 17 Naga tribes represented under one roof',
      'Kisama Heritage Village is a UNESCO aspirant site',
      'Rock concert attracts international artists',
      'Visitors can taste and try all Naga traditions',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Hornbill_Festival_Nagaland_India.jpg/1280px-Hornbill_Festival_Nagaland_India.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Naga_Warriors_Dance_Hornbill.jpg/1280px-Naga_Warriors_Dance_Hornbill.jpg',
    ],
  },
  {
    state: 'Assam',
    festival: 'Bihu',
    month: 'Apr',
    emoji: '🌾',
    color: '#2ecc71',
    desc: 'Three Bihus celebrate harvest with Bihu dance, husori songs, and petha fights.',
    fullDesc:
      'Bihu is a set of three festivals celebrated throughout the year in Assam. Rongali Bihu (April) marks the Assamese New Year and spring with energetic Bihu dances by young men and women. Kongali Bihu (October) is the "sad Bihu" celebrating with earthen lamps. Bhogali Bihu (January) marks the end of harvest with community feasts called Uruka and Meji bonfires.',
    traditions: [
      'Bihu dance in open fields by youth',
      'Husori — door-to-door folk singing',
      'Making traditional Bihu sweets (pitha, laru)',
      'Meji bonfire (Bhogali Bihu)',
      'Uruka — eve feast with community',
      'Buffalo fights (Moh-juj) celebration',
    ],
    highlights: [
      'Rongali Bihu celebrated for entire month of April',
      "Bihu dance recognized as India's classical dance form",
      "Biggest Bihu celebration in Guwahati's Sarusajai Stadium",
      'Ancient 1500-year-old Assamese tradition',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Bihu_dance_Assam.jpg/1280px-Bihu_dance_Assam.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Bihu_Festival_Assam_India.jpg/1280px-Bihu_Festival_Assam_India.jpg',
    ],
  },
  {
    state: 'Uttar Pradesh',
    festival: 'Holi (Braj)',
    month: 'Mar',
    emoji: '🎨',
    color: '#e91e63',
    desc: 'Legendary Lathmar Holi in Barsana with colors, flowers, and ancient traditions.',
    fullDesc:
      "Braj (Mathura-Vrindavan) is the birthplace of Lord Krishna and Holi here is the most legendary in India. Lathmar Holi in Barsana sees women chase men with wooden sticks as men try to shield themselves. The festival lasts several days with Phulon Ki Holi (flowers only) at Vrindavan's Banke Bihari Temple, color festivals, and Holika Dahan bonfires.",
    traditions: [
      'Lathmar Holi — women beat men with sticks in Barsana',
      'Phulon Ki Holi with flower petals at Vrindavan',
      'Holika Dahan bonfire on eve of Holi',
      'Abir-Gulal natural color play',
      'Holi Milap — community gathering',
      'Mathura temple Holi with flowers and gulal',
    ],
    highlights: [
      'Barsana Lathmar Holi is 5000+ years old tradition',
      'Vrindavan Holi lasts 40 days',
      'Attracts thousands of foreign tourists',
      'Associated with Lord Krishna-Radha love story',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Lathmar_Holi_Barsana.jpg/1280px-Lathmar_Holi_Barsana.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Holi_Colors_Vrindavan.jpg/1280px-Holi_Colors_Vrindavan.jpg',
    ],
  },
  {
    state: 'Himachal Pradesh',
    festival: 'Kullu Dussehra',
    month: 'Oct',
    emoji: '⛰️',
    color: '#0984e3',
    desc: 'Unique week-long Dussehra with 200+ deities parading through Kullu Valley.',
    fullDesc:
      'Kullu Dussehra is celebrated differently from the rest of India — when other places burn Ravana effigies, Kullu holds a grand procession of 200+ local deities gathered from across Himachal Pradesh into the Kullu Dhalpur Maidan. The festival lasts 7 days with folk performances, fairs, and the famous Kullu shawl market.',
    traditions: [
      '200+ local deities brought in palanquins to Kullu',
      "Rath Yatra of Lord Raghunath (Kullu's patron deity)",
      'Nati folk dance by Kulluvis',
      'Lankadhahan (Lanka burning) riverside ritual',
      'Massive fair with Kullu shawl market',
      'Traditional music with dhol and nagara',
    ],
    highlights: [
      'International Festival status since 1972',
      '200+ deities gather in one place',
      'Unique tradition not found elsewhere in India',
      'Set in scenic Kullu valley with Himalayan backdrop',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Kullu_Dussehra_Himachal_Pradesh.jpg/1280px-Kullu_Dussehra_Himachal_Pradesh.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Kullu_Dhalpur_Maidan_Festival.jpg/1280px-Kullu_Dhalpur_Maidan_Festival.jpg',
    ],
  },
  {
    state: 'Goa',
    festival: 'Shigmo',
    month: 'Mar',
    emoji: '🎭',
    color: '#1abc9c',
    desc: 'Spring festival with colorful float parades, folk dances, and music.',
    fullDesc:
      "Shigmo is Goa's version of Holi, celebrated across 14 days. It features a grand float parade (Shigmo Parade) through Panaji, Margao, and Mapusa with elaborately decorated floats depicting Hindu mythology. Folk dances like Dhalo, Romta Mel, and Fugdi are performed. Fields are covered with Shigmo flags in bright colors.",
    traditions: [
      'Shigmo Grand Parade with mythology floats',
      "Dhalo — women's midnight dance",
      'Romta Mel — street folk performance',
      'Fugdi circle dance',
      'Shigmo flags across Goan paddy fields',
      'Spring rituals honoring Lord Shiva',
    ],
    highlights: [
      '14-day festival across Goa',
      'Grand parade attracts 10,000+ spectators',
      'Blend of Hindu and Goan Konkan culture',
      'Celebrates spring harvest season',
    ],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Shigmo_Festival_Goa.jpg/1280px-Shigmo_Festival_Goa.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Shigmo_Float_Parade_Panaji.jpg/1280px-Shigmo_Float_Parade_Panaji.jpg',
    ],
  },
]

function FestivalDetail({ f, onClose }) {
  return (
    <GlassDialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <GlassDialogContent>
        <GlassDialogTitle>{f.festival}</GlassDialogTitle>
        <GlassDialogDescription>
          {f.state} · {f.month}
        </GlassDialogDescription>
        <div className="min-h-0 space-y-5 overflow-y-auto text-body-sm text-muted-foreground">
          <p className="leading-relaxed text-foreground">{f.fullDesc}</p>
          <div>
            <h3 className="mb-2 font-mono text-micro uppercase tracking-[0.08em] text-foreground">
              Traditions &amp; celebrations
            </h3>
            <ul className="grid list-disc gap-2 pl-5">
              {f.traditions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-mono text-micro uppercase tracking-[0.08em] text-foreground">
              Highlights
            </h3>
            <ul className="grid list-disc gap-2 pl-5">
              {f.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <GlassDialogFooter>
          <GlassDialogClose variant="solid" onClick={onClose}>
            Done
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}

function FestivalCard({ f, onClick }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Explore ${f.festival}`}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick()
        }
      }}
      onClick={onClick}
      className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-border bg-surface p-5 text-left transition-colors hover:border-foreground/30 hover:bg-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-foreground"
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Badge variant="outline" size="sm">
            {f.state}
          </Badge>
          <span className="font-mono text-micro text-muted-foreground">{f.month}</span>
        </div>

        <div className="mb-2.5 flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-stage text-xl">
            {f.emoji}
          </div>
          <h3 className="font-display text-lg font-medium leading-tight tracking-tight text-foreground">
            {f.festival}
          </h3>
        </div>

        <p className="line-clamp-2 text-caption leading-relaxed text-muted-foreground">{f.desc}</p>
      </div>

      <div className="mt-4 font-mono text-micro font-medium text-foreground underline decoration-border underline-offset-4 transition-colors group-hover:decoration-foreground">
        Explore traditions →
      </div>
    </div>
  )
}

const FESTIVAL_MONTHS = ['All', 'Jan', 'Feb', 'Mar', 'Apr', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function Festivals() {
  const [festivalSearch, setFestivalSearch] = useState('')
  const [monthFilter, setMonthFilter] = useState('All')
  const [showAllFestivals, setShowAllFestivals] = useState(false)
  const [selectedFestival, setSelectedFestival] = useState(null)
  const { t } = useTranslation()
  const { language, toggleBookmark, isBookmarked } = useStore()
  const [translatedFestivals, setTranslatedFestivals] = useState({})
  const [isTranslating, setIsTranslating] = useState(false)

  const { data: holidaysData } = useQuery({
    queryKey: ['in-holidays'],
    queryFn: fetchHolidays,
    staleTime: 6 * 60 * 60 * 1000,
  })

  const handleTranslateAll = async () => {
    if (language === 'en' || isTranslating) return
    setIsTranslating(true)
    try {
      const texts = FESTIVALS.map((f) => `${f.festival}\n${f.desc}`)
      const { translations } = await translateBatch(texts, language)
      const map = {}
      translations.forEach((tx, i) => {
        const [txFestival, ...txDescParts] = tx.split('\n')
        map[FESTIVALS[i].state + FESTIVALS[i].festival] = {
          festival: txFestival.trim(),
          desc: txDescParts.join(' ').trim(),
        }
      })
      setTranslatedFestivals(map)
    } catch (e) {
      console.error('Festival translation failed', e)
    } finally {
      setIsTranslating(false)
    }
  }

  const filteredFestivals = useMemo(() => {
    let ff = FESTIVALS
    if (monthFilter !== 'All') {
      ff = ff.filter((f) => String(f.month || '').toLowerCase().includes(monthFilter.toLowerCase()))
    }
    if (festivalSearch.trim()) {
      const q = festivalSearch.toLowerCase()
      ff = ff.filter(
        (f) => f.state.toLowerCase().includes(q) || f.festival.toLowerCase().includes(q),
      )
    }
    return showAllFestivals || monthFilter !== 'All' ? ff : ff.slice(0, 8)
  }, [festivalSearch, monthFilter, showAllFestivals])

  return (
    <div className="page">
      <div className="relative mb-6 overflow-hidden rounded-[28px] border border-border bg-stage">
        <img
          src="/festivals-banner.png"
          alt="Indian Festivals"
          className="block h-36 w-full object-cover opacity-80 sm:h-48"
        />
        <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-background/95 via-background/70 to-transparent px-6 sm:px-8">
          <div className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
            Regional Cultural Calendar
          </div>
          <h2 className="mt-1 font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
            Festivals of India
          </h2>
          <p className="mt-1.5 max-w-[44ch] text-body-sm text-muted-foreground">
            Select any celebration to inspect regional traditions, rituals, and highlights.
          </p>
        </div>
      </div>

      {holidaysData?.holidays?.length > 0 ? (
        <div className="mb-6 rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
              Upcoming India Public Holidays (Live)
            </span>
            <Badge variant="new" size="sm">
              Next in {holidaysData.holidays[0].daysUntil} days
            </Badge>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {holidaysData.holidays.slice(0, 4).map((h) => (
              <div
                key={`${h.date}-${h.name}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-caption font-medium text-foreground">{h.name}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">{h.date}</div>
                </div>
                <Badge variant="outline" size="sm">
                  {h.daysUntil === 0 ? 'Today' : `${h.daysUntil}d`}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            value={festivalSearch}
            onChange={(e) => setFestivalSearch(e.target.value)}
            placeholder="Search state or festival…"
            className="h-10 w-full rounded-full border border-border bg-surface px-4 text-body-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:max-w-xs"
          />
          <span className="font-mono text-micro text-muted-foreground tabular-nums">
            Showing {filteredFestivals.length} of {FESTIVALS.length} festivals
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FESTIVAL_MONTHS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMonthFilter(m)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                monthFilter === m
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-surface text-muted-foreground hover:text-foreground'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredFestivals.map((f) => {
          const key = f.state + f.festival
          const tx = language === 'en' ? null : translatedFestivals[key]
          const displayF = { ...f, festival: tx?.festival || f.festival, desc: tx?.desc || f.desc }
          return <FestivalCard key={key} f={displayF} onClick={() => setSelectedFestival(f)} />
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {!festivalSearch.trim() && FESTIVALS.length > 8 ? (
          <GlassButton
            material="tinted"
            size="md"
            onClick={() => setShowAllFestivals(!showAllFestivals)}
          >
            {showAllFestivals
              ? 'Show fewer'
              : `${t('sections.viewAll', 'View all')} ${FESTIVALS.length} festivals →`}
          </GlassButton>
        ) : null}
        {language !== 'en' ? (
          <GlassButton
            material="clear"
            size="md"
            onClick={
              Object.keys(translatedFestivals).length > 0
                ? () => setTranslatedFestivals({})
                : handleTranslateAll
            }
            disabled={isTranslating}
          >
            {isTranslating
              ? 'Translating…'
              : Object.keys(translatedFestivals).length > 0
                ? 'Show original'
                : 'Translate festivals'}
          </GlassButton>
        ) : null}
      </div>

      {selectedFestival ? (
        <FestivalDetail f={selectedFestival} onClose={() => setSelectedFestival(null)} />
      ) : null}
      {selectedFestival ? (
        <div className="mt-3 flex justify-center">
          <GlassButton
            material="clear"
            size="sm"
            onClick={() =>
              toggleBookmark({
                id: `fest-${selectedFestival.festival}`,
                kind: 'festival',
                title: `${selectedFestival.festival} (${selectedFestival.state})`,
                subtitle: selectedFestival.month,
                route: '/festivals',
              })
            }
          >
            {isBookmarked(`fest-${selectedFestival.festival}`) ? 'Saved in bookmarks ✓' : 'Bookmark festival'}
          </GlassButton>
        </div>
      ) : null}
    </div>
  )
}
