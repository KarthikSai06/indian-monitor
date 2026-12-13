import ScenePicker from '../components/ScenePicker'
import EditionLandscape from '../components/EditionLandscape'
import NumberFlow from '@number-flow/react'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LotusMedallion } from '../components/IndianMotifs'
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
import { fetchHolidays, fetchNews, translateBatch } from '../lib/api'
import useStore from '../store/useStore'

const FESTIVALS = [
  {
    state: 'Karnataka',
    festival: 'Mysuru Dasara',
    month: 'Oct',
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
  {
    state: 'Telangana',
    festival: 'Bathukamma',
    month: 'Oct',
    color: '#e84393',
    desc: 'Vibrant floral festival of Telangana celebrated with stacked seasonal blossoms and folk songs.',
    fullDesc:
      "Bathukamma is Telangana's iconic floral festival honoring Goddess Gauri as the patron of womanhood and fertility. Women craft seven-tiered concentric flower arrangements (gopuram-shaped) using vibrant wild blossoms like Gunuka and Tangedu, dancing and singing traditional Bathukamma songs around them in the evenings.",
    traditions: [
      'Stacking Gunuka & Tangedu blossoms in concentric tiers',
      'Evening circular folk dance & clapping songs',
      'Saddula Bathukamma grand finale on Ashtami',
      'Respectful immersion of flower arrangements in ponds',
    ],
    highlights: [
      'Official State Festival of Telangana',
      'Uses medicinal wild blooms to purify local water bodies',
      'Nine days of community songs across Hyderabad & Warangal',
    ],
    images: [],
  },
  {
    state: 'Ladakh',
    festival: 'Hemis Festival',
    month: 'Jul',
    color: '#0284c7',
    desc: 'Sacred Himalayan masked Cham dances and monastic pageantry at Hemis Monastery.',
    fullDesc:
      'Held every summer in the courtyard of the historic Hemis Monastery in Ladakh, the two-day Hemis Tsechu celebrates the birth anniversary of Guru Padmasambhava (Guru Rinpoche). Monks adorned in vibrant silk brocades and papier-mache masks perform sacred Cham ritual dances to the thunderous beat of long horns and cymbals.',
    traditions: [
      'Masked Cham sacred monastery dances',
      'Unfurling of giant silk Thangka scroll',
      'Monastic long-horn Dungchen & cymbal music',
      'Ladakhi artisan crafts fair outside monastery walls',
    ],
    highlights: [
      'Largest Buddhist monastic gathering in Ladakh',
      'Giant 2-storey embroidered Thangka displayed once every 12 years',
      'Set at 3,600 meters elevation in the Himalayas',
    ],
    images: [],
  },
  {
    state: 'Pan-India',
    festival: 'Diwali (Deepavali)',
    month: 'Nov',
    color: '#f59e0b',
    desc: 'Festival of Lights illuminating homes, ghats, and markets across every state in India.',
    fullDesc:
      'Diwali, the Festival of Lights, is celebrated over five days across India with earthen diyas, intricate doorstep rangoli, family feasts, and temple illuminations. From Ayodhya Deepotsav along the Saryu riverbanks to Golden Temple Bandi Chhor Divas in Amritsar and Kali Puja in Kolkata, every region adds its own radiant customs.',
    traditions: [
      'Lighting clay diyas & sky lanterns',
      'Intricate rangoli & marigold torans at entrances',
      'Lakshmi-Ganesha evening Puja',
      'Sharing mithai & festive gifts with neighbors',
    ],
    highlights: [
      'Celebrated nationwide across diverse regional traditions',
      'UNESCO Intangible Cultural Heritage of Humanity',
      'Ayodhya Deepotsav sets world records with 20+ lakh diyas',
    ],
    images: [],
  },
]

const STATE_REGION = {
  'Tamil Nadu': 'South',
  Kerala: 'South',
  Karnataka: 'South',
  Telangana: 'South',
  'Andhra Pradesh': 'South',
  Punjab: 'North',
  'Uttar Pradesh': 'North',
  'Himachal Pradesh': 'North',
  Ladakh: 'North',
  Rajasthan: 'West',
  Gujarat: 'West',
  Maharashtra: 'West',
  Goa: 'West',
  'West Bengal': 'East',
  Bihar: 'East',
  Odisha: 'East',
  Nagaland: 'Northeast',
  Assam: 'Northeast',
  'Pan-India': 'Pan-India',
}

const REGION_TABS = ['All', 'North', 'South', 'East', 'West', 'Northeast', 'Pan-India']
const FESTIVAL_MONTHS = ['All', 'Jan', 'Feb', 'Mar', 'Apr', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function downloadHolidayIcs(holiday) {
  if (!holiday?.date || !holiday?.name) return
  const cleanDate = holiday.date.replace(/-/g, '')
  const nextDateObj = new Date(`${holiday.date}T00:00:00Z`)
  nextDateObj.setUTCDate(nextDateObj.getUTCDate() + 1)
  const endDate = nextDateObj.toISOString().slice(0, 10).replace(/-/g, '')
  const uid = `${cleanDate}-${holiday.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@bharatmonitor.in`

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bharat Monitor//Indian Holidays//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART;VALUE=DATE:${cleanDate}`,
    `DTEND;VALUE=DATE:${endDate}`,
    `SUMMARY:${holiday.name} (India Holiday)`,
    'DESCRIPTION:Synced from Bharat Monitor Cultural Calendar',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${holiday.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`
  a.click()
  URL.revokeObjectURL(url)
}

function Rangoli({ festival }) {
  const petals = 6 + (festival.state.length % 4) * 2
  return (
    <svg viewBox="-28 -28 56 56" aria-hidden="true" className="edition-rangoli" style={{ '--petal': festival.color }}>
      <circle r="26" fill="var(--background)" stroke="currentColor" strokeWidth=".6" />
      {Array.from({length: petals}, (_, i) => (
        <g key={i} transform={'rotate(' + i * 360 / petals + ')'}>
          <path d="M0-4Q-11-12 0-21Q11-12 0-4" fill="currentColor" />
          <path d="M0-7Q-4-12 0-17Q4-12 0-7" fill="var(--background)" />
          <circle cy="-23" r="1.5" fill="var(--edition-link)" />
          <path transform={'rotate(' + 180 / petals + ')'} d="M0-11Q-5-16 0-19Q5-16 0-11" fill="var(--edition-link)" />
        </g>
      ))}
      <circle r="6" fill="var(--edition-link)" stroke="var(--background)" />
      <circle r="3" fill="#ffc167"/>
    </svg>
  )
}

function FestivalDetail({ f, onClose, saved, onToggleBookmark }) {
  return (
    <GlassDialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <GlassDialogContent
        tint={0.97}
        blur={24}
        dim={0.55}
        optics={{ frostMix: 1, frostEdge: 1, bendDepth: 0 }}
        className="max-w-2xl"
      >
        <GlassDialogTitle className="flex items-center gap-2.5">
          <Rangoli festival={f} />
          <span>{f.festival}</span>
        </GlassDialogTitle>
        <GlassDialogDescription>
          {f.state} · {STATE_REGION[f.state] || 'India'} · {f.month}
        </GlassDialogDescription>
        <div className="min-h-0 max-h-[60vh] space-y-5 overflow-y-auto pr-1 text-body-sm text-muted-foreground">
          {f.images?.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {f.images.slice(0, 2).map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={f.festival}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                  className="aspect-[16/10] w-full rounded-xl border border-border bg-stage object-cover"
                />
              ))}
            </div>
          ) : null}

          <p className="leading-relaxed text-foreground">{f.fullDesc}</p>

          <div>
            <h3 className="mb-2 font-mono text-micro uppercase tracking-[0.08em] text-foreground">
              Traditions &amp; Celebrations
            </h3>
            <ul className="grid list-disc gap-2 pl-5">
              {f.traditions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-mono text-micro uppercase tracking-[0.08em] text-foreground">
              Cultural Highlights
            </h3>
            <ul className="grid list-disc gap-2 pl-5">
              {f.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <GlassDialogFooter className="flex flex-wrap justify-between gap-2">
          <GlassButton material="clear" size="sm" onClick={onToggleBookmark}>
            {saved ? 'Saved in Bookmarks ✓' : 'Bookmark Festival ☆'}
          </GlassButton>
          <GlassDialogClose variant="solid" onClick={onClose}>
            Done
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}

function FestivalCard({ f, saved, onToggleBookmark, onClick }) {
  const region = STATE_REGION[f.state] || 'India'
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
      className="edition-festival press group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface/92 p-5 text-left backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-foreground"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 size-24 rounded-full blur-2xl opacity-15 transition-opacity group-hover:opacity-30"
        style={{ backgroundColor: f.color }}
      />
      <div className="relative">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" size="sm">
              {f.state}
            </Badge>
            <span className="font-mono text-[10px] text-muted-foreground">{region}</span>
          </div>
          <span className="rounded-full bg-stage px-2 py-0.5 font-mono text-[10px] text-foreground">
            {f.month}
          </span>
        </div>

        <div className="mb-2.5 flex items-center gap-3">
          <Rangoli festival={f} />
          <h3 className="font-display text-lg font-medium leading-tight tracking-tight text-foreground">
            {f.festival}
          </h3>
        </div>

        <p className="line-clamp-2 text-body-sm leading-relaxed text-muted-foreground">{f.desc}</p>
      </div>

      <div className="relative mt-4 flex items-center justify-between border-t border-border/70 pt-3">
        <span className="font-mono text-micro font-medium text-foreground underline decoration-border underline-offset-4 transition-colors group-hover:decoration-foreground">
          Explore traditions →
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleBookmark()
          }}
          className="rounded-md border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground hover:border-foreground/40 hover:text-foreground"
          aria-label={saved ? 'Remove bookmark' : 'Bookmark festival'}
        >
          {saved ? 'Saved ★' : 'Save ☆'}
        </button>
      </div>
    </div>
  )
}

export default function Festivals() {
  const [preview, setPreview] = useState('')
  const [festivalSearch, setFestivalSearch] = useState('')
  const [regionFilter, setRegionFilter] = useState('All')
  const [monthFilter, setMonthFilter] = useState('All')
  const [showAllHolidays, setShowAllHolidays] = useState(false)
  const [showAllFestivals, setShowAllFestivals] = useState(false)
  const [selectedFestival, setSelectedFestival] = useState(null)
  const { t } = useTranslation()
  const { language, homeState, toggleBookmark, isBookmarked } = useStore()
  const [translatedFestivals, setTranslatedFestivals] = useState({})
  const [isTranslating, setIsTranslating] = useState(false)

  const { data: holidaysData } = useQuery({
    queryKey: ['in-holidays'],
    queryFn: fetchHolidays,
    staleTime: 6 * 60 * 60 * 1000,
  })

  const { data: cultureNews } = useQuery({
    queryKey: ['culture-heritage-wire'],
    queryFn: () => fetchNews('all', 1, 'festival'),
    staleTime: 10 * 60 * 1000,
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
    if (regionFilter !== 'All') {
      ff = ff.filter((f) => (STATE_REGION[f.state] || 'India') === regionFilter)
    }
    if (monthFilter !== 'All') {
      ff = ff.filter((f) => String(f.month || '').toLowerCase().includes(monthFilter.toLowerCase()))
    }
    if (festivalSearch.trim()) {
      const q = festivalSearch.toLowerCase()
      ff = ff.filter(
        (f) =>
          f.state.toLowerCase().includes(q) ||
          f.festival.toLowerCase().includes(q) ||
          f.desc.toLowerCase().includes(q)
      )
    }
    return showAllFestivals || monthFilter !== 'All' || regionFilter !== 'All' || festivalSearch.trim()
      ? ff
      : ff.slice(0, 9)
  }, [festivalSearch, regionFilter, monthFilter, showAllFestivals])

  const allHolidays = holidaysData?.holidays || []
  const nextHoliday = allHolidays[0] || null
  const visibleHolidays = showAllHolidays ? allHolidays : allHolidays.slice(0, 4)
  const cultureStories = (cultureNews?.articles || []).slice(0, 4)

  const toggleFestBookmark = (f) =>
    toggleBookmark({
      id: `fest-${f.festival}`,
      kind: 'festival',
      title: `${f.festival} (${f.state})`,
      subtitle: f.month,
      route: '/festivals',
    })

  return (
    <div className="page edition-calendar">
      <div className="edition-mast edition-home">
        <EditionLandscape key={preview} scene="/festivals" format="strip" preview={preview} inset={!!nextHoliday} />
        <div className="edition-heading">
          <div className="edition-label">भारतीय उत्सव</div>
          <h1 className="edition-title">Culture &amp; celebrations</h1>
          <p>Explore regional traditions and plan your holidays.</p>
          <ScenePicker value={preview} onChange={setPreview} festivalsOnly />
        </div>
        <div className="edition-quick">
          {nextHoliday ? (
            <div className="rounded-2xl border border-border bg-surface/90 p-5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                  Next National Holiday
                </span>
                <Badge variant={nextHoliday.daysUntil <= 3 ? 'new' : 'improved'} size="sm">
                  {nextHoliday.daysUntil === 0 ? 'Today' : `${nextHoliday.daysUntil} days left`}
                </Badge>
              </div>
              <div className="mt-2 font-display text-2xl font-medium tracking-tight text-foreground">
                {nextHoliday.name}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                <span className="font-mono text-caption text-muted-foreground tabular-nums">
                  {nextHoliday.date} · <NumberFlow value={nextHoliday.daysUntil} />d countdown
                </span>
                <button
                  type="button"
                  onClick={() => downloadHolidayIcs(nextHoliday)}
                  className="press rounded-full bg-foreground px-3 py-1 font-mono text-[10px] font-medium text-background hover:opacity-90"
                >
                  + Add to Calendar (.ics)
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Expandable Upcoming Public Holidays Calendar Strip */}
      {allHolidays.length > 0 ? (
        <div className="mb-8 rounded-[28px] bg-stage p-3 sm:p-4">
          <div className="rounded-[22px] border border-border bg-surface/92 p-4 sm:p-5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-micro uppercase tracking-[0.08em] text-muted-foreground">
                  Upcoming India Public Holidays ({allHolidays.length})
                </span>
                <Badge variant="new" size="sm">
                  Live Calendar
                </Badge>
              </div>
              {allHolidays.length > 4 ? (
                <button
                  type="button"
                  onClick={() => setShowAllHolidays((v) => !v)}
                  className="font-mono text-[11px] text-foreground underline underline-offset-4 hover:opacity-80"
                >
                  {showAllHolidays ? 'Show top 4' : `Show all ${allHolidays.length} dates →`}
                </button>
              ) : null}
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleHolidays.map((h) => (
                <div
                  key={`${h.date}-${h.name}`}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-border bg-background/65 px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-caption font-medium text-foreground">{h.name}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{h.date}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge variant="outline" size="sm">
                      {h.daysUntil === 0 ? 'Today' : `${h.daysUntil}d`}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => downloadHolidayIcs(h)}
                      title="Download .ics calendar invite"
                      className="rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground"
                    >
                      .ics
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Filter Bar: Search, Region, Home State & Months */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-border bg-surface/90 p-4 backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={festivalSearch}
              onChange={(e) => setFestivalSearch(e.target.value)}
              placeholder="Search state, festival, tradition…"
              className="h-9 w-full rounded-full border border-border bg-background px-4 text-body-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:w-64"
            />
            {homeState ? (
              <button
                type="button"
                onClick={() => setFestivalSearch((cur) => (cur === homeState ? '' : homeState))}
                className={`press h-9 rounded-full border px-3 font-mono text-[11px] transition-colors ${
                  festivalSearch.toLowerCase() === homeState.toLowerCase()
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border-strong bg-stage text-foreground hover:border-foreground'
                }`}
              >
                ★ {homeState}
              </button>
            ) : null}
          </div>
          <span className="font-mono text-micro text-muted-foreground tabular-nums">
            Showing {filteredFestivals.length} of {FESTIVALS.length} festivals
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-2.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
            Region:
          </span>
          {REGION_TABS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegionFilter(r)}
              className={`press rounded-full border px-3 py-1 text-micro font-medium transition-colors ${
                regionFilter === r
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
            Month:
          </span>
          {FESTIVAL_MONTHS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMonthFilter(m)}
              className={`press rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                monthFilter === m
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Festival Showcase Stage */}
      <div className="rounded-[28px] bg-stage p-3 sm:p-4">
        <div className="grid min-w-0 grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFestivals.map((f) => {
            const key = f.state + f.festival
            const tx = language === 'en' ? null : translatedFestivals[key]
            const displayF = { ...f, festival: tx?.festival || f.festival, desc: tx?.desc || f.desc }
            return (
              <FestivalCard
                key={key}
                f={displayF}
                saved={isBookmarked(`fest-${f.festival}`)}
                onToggleBookmark={() => toggleFestBookmark(f)}
                onClick={() => setSelectedFestival(f)}
              />
            )
          })}
          {filteredFestivals.length === 0 ? (
            <div className="col-span-full py-10 text-center font-mono text-caption text-muted-foreground">
              No festivals match your filters. Try clearing Region or Month filters.
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {!festivalSearch.trim() && regionFilter === 'All' && monthFilter === 'All' && FESTIVALS.length > 9 ? (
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

      {/* Live Cultural & Heritage Wire */}
      {cultureStories.length > 0 ? (
        <section className="mt-10 border-t border-rail pt-8">
          <div className="mb-4 flex items-center gap-2">
            <LotusMedallion className="size-3.5 text-foreground/75" />
            <span className="bm-eyebrow mb-0">Live Cultural &amp; Heritage Stories</span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            {cultureStories.map((art) => (
              <a
                key={art.id || art.link}
                href={art.link}
                target="_blank"
                rel="noopener noreferrer"
                className="press rounded-2xl border border-border bg-surface/90 p-4 no-underline transition-all hover:-translate-y-0.5 hover:border-border-strong"
              >
                <div className="mb-1.5 font-mono text-[10px] text-muted-foreground">
                  {art.source}
                  {art.state && art.state !== 'India' ? ` · ${art.state}` : ''}
                </div>
                <div className="line-clamp-2 text-body-sm font-medium leading-snug text-foreground">
                  {art.title}
                </div>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {selectedFestival ? (
        <FestivalDetail
          f={selectedFestival}
          saved={isBookmarked(`fest-${selectedFestival.festival}`)}
          onToggleBookmark={() => toggleFestBookmark(selectedFestival)}
          onClose={() => setSelectedFestival(null)}
        />
      ) : null}
    </div>
  )
}
