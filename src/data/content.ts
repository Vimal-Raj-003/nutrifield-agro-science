export type Lang = 'en' | 'hi'

export type RouteKey =
  | 'home'
  | 'products'
  | 'nursery'
  | 'soil-test'
  | 'ask-ai'
  | 'smart-farm'
  | 'knowledge'
  | 'about'
  | 'contact'
  | 'account'
  | 'privacy'
  | 'admin'

export const COPY = {
  en: {
    brandTag: 'Nutrifield Agro Science Pvt. Ltd.',
    locations: 'Shimla, Himachal Pradesh · Sonipat, Haryana',
    nav: {
      home: 'Home',
      products: 'Products',
      nursery: 'Nursery',
      soilTest: 'Soil Test',
      askAi: 'Ask AI',
      smartFarm: 'Smart Farm',
      knowledge: 'Knowledge',
      about: 'About & Lab',
      contact: 'Contact',
      login: 'Log in',
      admin: 'Admin',
    },
    hero: {
      badge: 'SHIMLA, HP · SONIPAT, HARYANA · SMART FARMERS',
      title: 'Better crops, backed by science.',
      subtitle:
        'Certified virus-free High-Density Apple, Blueberry & Persimmon saplings, periodic Soil & Leaf Lab testing, specialty orchard nutrition, modern tools, and AI farm advisory.',
      ctaPrimary: 'Get free advice',
      ctaSecondary: 'See products',
      trustLine: 'Lab-tested inputs · Virus-indexed nursery · DPDP 2023 data protection',
    },
    quickTiles: [
      { route: 'soil-test' as RouteKey, title: 'Test your soil', desc: 'Soil, organic carbon & leaf lab analysis' },
      { route: 'ask-ai' as RouteKey, title: 'Ask AI about any crop', desc: 'Live weather + indicative orchard advice' },
      { route: 'nursery' as RouteKey, title: 'Nursery & plants', desc: 'Virus-free Apple M9/MM106 & Blueberries' },
      { route: 'knowledge' as RouteKey, title: 'Farmer stories', desc: 'Crop calendar, schemes & field results' },
    ],
    privacyBadge: 'Your details are private. Protected under DPDP Act 2023.',
    offlineBanner: 'You are offline. Your entries are saved and will send when the network returns.',
    cookie: {
      title: 'Your privacy comes first',
      body: 'We use essential cookies to keep this site working. Choose whether to allow optional analytics or updates.',
      acceptAll: 'Accept all',
      rejectOptional: 'Reject optional',
      choose: 'Choose',
    },
  },
  hi: {
    brandTag: 'न्यूट्रीफील्ड एग्रो साइंस प्रा. लि.',
    locations: 'शिमला, हिमाचल प्रदेश · सोनीपत, हरियाणा',
    nav: {
      home: 'होम',
      products: 'उत्पाद',
      nursery: 'नर्सरी',
      soilTest: 'मिट्टी जांच',
      askAi: 'एआई सलाह',
      smartFarm: 'स्मार्ट फार्म',
      knowledge: 'किसान ज्ञान',
      about: 'हमारे बारे में',
      contact: 'संपर्क',
      login: 'लॉग इन',
      admin: 'एडमिन',
    },
    hero: {
      badge: 'शिमला, हिमाचल · सोनीपत, हरियाणा · स्मार्ट फार्मर्स',
      title: 'विज्ञान से बेहतर फसलें।',
      subtitle:
        'वायरस-मुक्त हाई-डेंसिटी सेब, ब्लूबेरी और जापानी फल (पर्सिमन) के पौधे, मिट्टी एवं पत्ती प्रयोगशाला जांच, विशेष पोषक तत्व, आधुनिक बागवानी उपकरण और एआई फसल सलाह।',
      ctaPrimary: 'निःशुल्क सलाह लें',
      ctaSecondary: 'उत्पाद देखें',
      trustLine: 'लैब-परीक्षित पोषण · वायरस-मुक्त नर्सरी · किसान डेटा सुरक्षित',
    },
    quickTiles: [
      { route: 'soil-test' as RouteKey, title: 'मिट्टी की जांच कराएं', desc: 'मिट्टी, ऑर्गेनिक कार्बन व पत्ती लैब टेस्ट' },
      { route: 'ask-ai' as RouteKey, title: 'किसी भी फसल पर पूछें', desc: 'लाइव मौसम + मार्गदर्शक कृषि सलाह' },
      { route: 'nursery' as RouteKey, title: 'नर्सरी और पौधे', desc: 'वायरस-मुक्त सेब M9/MM106 व ब्लूबेरी' },
      { route: 'knowledge' as RouteKey, title: 'किसान कहानियाँ', desc: 'फसल कैलेंडर, सरकारी योजनाएं व मंडी भाव' },
    ],
    privacyBadge: 'आपकी जानकारी पूरी तरह निजी है। DPDP अधिनियम 2023 के तहत सुरक्षित।',
    offlineBanner: 'आप ऑफ़लाइन हैं। आपकी जानकारी सेव है और नेटवर्क आने पर भेज दी जाएगी।',
    cookie: {
      title: 'आपकी गोपनीयता सबसे पहले',
      body: 'साइट को सुचारू चलाने के लिए आवश्यक कुकीज़ उपयोग होती हैं। वैकल्पिक विकल्प आप स्वयं चुनें।',
      acceptAll: 'सभी स्वीकार करें',
      rejectOptional: 'वैकल्पिक अस्वीकार करें',
      choose: 'चुनें',
    },
  },
}

export interface ProductItem {
  id: string
  name: string
  category:
    | 'Specialty Fertilizer'
    | 'Bio-Stimulant'
    | 'Micronutrient'
    | 'Soil Health'
    | 'Foliar Nutrition'
    | 'Orchard Machinery'
  crops: string
  pack: string
  summary: string
  benefits: string[]
  usage: string
  datasheetSize: string
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'nf-apple-calbor',
    name: 'NutriField CalBor Orchard Pro',
    category: 'Foliar Nutrition',
    crops: 'High-Density Apple, Persimmon, Pear',
    pack: '1 L / 5 L',
    summary: 'Glycine-chelated Calcium + Boron foliar complex for bitter-pit prevention and crisp fruit firmness.',
    benefits: ['Supports uniform fruit set and skin finish', 'Zero chloride residue on tender foliage', 'Compatible with orchard mist sprayers'],
    usage: 'Apply as per Soil & Leaf Lab report at petal fall and fruit development.',
    datasheetSize: 'PDF · 420 KB',
  },
  {
    id: 'nf-berry-acid-fert',
    name: 'BerryAcid 14-07-14 + Fe',
    category: 'Specialty Fertilizer',
    crops: 'Blueberry, Raspberry, Acid-Loving Berries',
    pack: '1 kg / 25 kg',
    summary: 'Ammonium-nitrogen specialty water-soluble nutrition formulated for pH 4.5–5.2 blueberry substrates.',
    benefits: ['Maintains acidic root-zone pH naturally', 'Zero sodium and chloride-free formulation', 'Rapid uptake in coco-peat & polyhouse drip'],
    usage: 'Run through drip fertigation calibrated to weekly EC and pH checks.',
    datasheetSize: 'PDF · 380 KB',
  },
  {
    id: 'nf-micro-chelate-6',
    name: 'NutriChelate Zn-B-Fe-Mg Blend',
    category: 'Micronutrient',
    crops: 'Apple, Blueberry, Vegetables, Wheat',
    pack: '500 g / 1 kg',
    summary: 'Multi-chelated micronutrient blend targeting hidden deficiencies uncovered in Lab-to-Soil reports.',
    benefits: ['Fast chlorophyll recovery in chlorotic leaves', 'Stable across mountain and plain soil pH', 'Soil-microbe friendly with zero runoff waste'],
    usage: 'Foliar mist or drip application matched to lab micronutrient profile.',
    datasheetSize: 'PDF · 310 KB',
  },
  {
    id: 'nf-humic-carbon',
    name: 'LivingSoil Humic + Seaweed Consortia',
    category: 'Bio-Stimulant',
    crops: 'All Orchards, Nurseries, Regenerative Plots',
    pack: '1 kg / 5 L',
    summary: 'Potassium humate, cold-extracted Ascophyllum seaweed, and beneficial root microbes to lift Soil Organic Carbon.',
    benefits: ['Stimulates dense white feeder roots', 'Improves moisture holding in sloping soils', 'Supports regenerative topsoil recovery'],
    usage: 'Root-zone drench during spring flush and post-harvest recovery.',
    datasheetSize: 'PDF · 460 KB',
  },
  {
    id: 'nf-soil-balance',
    name: 'Custom Lab-Matched Soil Blend',
    category: 'Soil Health',
    crops: 'Plot-Specific Orchards & Row Crops',
    pack: 'Custom Acre Pack',
    summary: 'Tailored macro + trace formulation blended directly from your Nutrifield periodic soil & leaf report.',
    benefits: ['Eliminates guesswork and wasted input cost', 'Balances NPK alongside organic carbon', 'Includes seasonal agronomist check-in'],
    usage: 'Prepared after completing a Nutrifield Soil & Leaf Lab test.',
    datasheetSize: 'PDF · 290 KB',
  },
  {
    id: 'nf-orchard-sprayer',
    name: 'SmartMist Battery & Power Orchard Sprayer',
    category: 'Orchard Machinery',
    crops: 'High-Density Apple, Blueberry, Stone Fruits',
    pack: '16 L / 25 L Unit',
    summary: 'Lightweight high-pressure orchard sprayer and ergonomic pruning hand tools built for terraced hill farms.',
    benefits: ['Fine uniform mist saves up to 25% spray volume', 'Easy hillside portability with padded harness', 'Spare nozzles & local technician support'],
    usage: 'Ideal for trellis HDP rows and polyhouse berry tunnels.',
    datasheetSize: 'PDF · 640 KB',
  },
]

export interface NurseryPlant {
  id: string
  name: string
  category: 'Apple HDP' | 'Blueberry' | 'Persimmon' | 'Stone Fruits' | 'Rootstocks'
  origin: string
  rootstock: string
  plantingTime: string
  fruitingYear: string
  highlights: string[]
  image: string
}

export const NURSERY_PLANTS: NurseryPlant[] = [
  {
    id: 'apple-gala-m9',
    name: 'Gala Schnico Red (HDP Apple)',
    category: 'Apple HDP',
    origin: 'European Elite Mother Block',
    rootstock: 'Clonal M9 (T337) · Virus-Free',
    plantingTime: 'Dec – Feb (Winter Dormant)',
    fruitingYear: 'Year 2–3 Commercial Harvest',
    highlights: ['ELISA/PCR virus-indexed', 'High-density trellis ready (1,000+ trees/acre)', 'Deep uniform red finish'],
    image: '/images/photos/hero-apple-orchard.jpg',
  },
  {
    id: 'apple-jeromine-mm106',
    name: 'Jeromine / Redlum Gala',
    category: 'Apple HDP',
    origin: 'Authenticated European Germplasm',
    rootstock: 'MM106 / M9 Clonal Rootstock',
    plantingTime: 'Dec – Feb (Dormant)',
    fruitingYear: 'Year 3 Uniform Canopy',
    highlights: ['Adapted to Himachal mid & high hills', 'Strong healed graft union', 'Phased outdoor hardening'],
    image: '/images/photos/nursery-sapling-care.jpg',
  },
  {
    id: 'blueberry-southern-highbush',
    name: 'Southern Highbush Blueberry',
    category: 'Blueberry',
    origin: 'Imported Certified Tissue-Culture',
    rootstock: 'Own-Root Sterile Coco-Peat Plug',
    plantingTime: 'Oct – Mar (Polyhouse / Cool Hills)',
    fruitingYear: 'Year 2 Plump Berry Harvest',
    highlights: ['Low-chill & mid-chill selections', 'Dense fibrous root mass', 'Zero soil-borne nematodes'],
    image: '/images/photos/blueberry-orchard.jpg',
  },
  {
    id: 'persimmon-fuyu',
    name: 'Fuyu Non-Astringent Persimmon',
    category: 'Persimmon',
    origin: 'New Zealand / Certified Mother Tree',
    rootstock: 'Diospyros Lotus Certified Rootstock',
    plantingTime: 'Dec – Feb',
    fruitingYear: 'Year 3–4 High-Value Fruit',
    highlights: ['Crisp sweet edible-firm fruit', 'High market return in Shimla & Kullu', 'Strict caliper & height grading'],
    image: '/images/photos/persimmon-orchard.jpg',
  },
  {
    id: 'rootstock-m9-mm106',
    name: 'Clonal Rootstocks (M9 / MM106 / M7)',
    category: 'Rootstocks',
    origin: 'Bio-Secure Stool Beds',
    rootstock: 'Virus-Free Clonal Lines',
    plantingTime: 'Contract Propagation Booking',
    fruitingYear: 'Commercial Orchard Foundation',
    highlights: ['Size-controlling architecture', 'Zero collar rot / woolly aphid screening', 'Bulk commercial nursery supply'],
    image: '/images/photos/clonal-rootstock-graft.jpg',
  },
]

export const CROP_CALENDAR = [
  { month: 'Jan – Feb', apple: 'Dormant pruning & HDP sapling planting', blueberry: 'Media pH check (4.5–5.2) & winter care', persimmon: 'Dormant planting & basin preparation' },
  { month: 'Mar – Apr', apple: 'Bud break, pink bud & soil/leaf lab test', blueberry: 'Flowering & gentle drip fertigation', persimmon: 'Spring shoot emergence & organic mulch' },
  { month: 'May – Jun', apple: 'Fruit set, Calcium-Boron foliar & drip', blueberry: 'Early berry sizing & moisture balance', persimmon: 'Fruit set & micronutrient check' },
  { month: 'Jul – Aug', apple: 'Fruit sizing, color & early harvest (low hills)', blueberry: 'Peak harvest & post-pick soil recovery', persimmon: 'Fruit expansion & canopy airflow' },
  { month: 'Sep – Oct', apple: 'Peak high-hill harvest & post-harvest nutrition', blueberry: 'Pruning & humic carbon enrichment', persimmon: 'Golden-orange harvest & grading' },
  { month: 'Nov – Dec', apple: 'Leaf fall, soil organic carbon test & compost', blueberry: 'Chilling rest & polyhouse maintenance', persimmon: 'Post-harvest rest & soil testing' },
]

export const GOVT_SCHEMES = [
  {
    name: 'PM-KISAN Samman Nidhi',
    benefit: '₹6,000/year direct income support in 3 installments for eligible landholding farmers.',
    steps: 'Register via local Patwari/CSC or pmkisan.gov.in with land record & mobile e-KYC.',
    url: 'https://pmkisan.gov.in/',
  },
  {
    name: 'Soil Health Card (SHC) Scheme',
    benefit: 'Government-backed soil nutrient status card every 2 years to guide balanced fertilization.',
    steps: 'Submit soil sample at district lab or track card online at soilhealth.dac.gov.in.',
    url: 'https://soilhealth.dac.gov.in/',
  },
  {
    name: 'MIDH / HDP Orchard Subsidy (Himachal & Haryana)',
    benefit: 'Capital assistance for High-Density Apple plantations, drip irrigation, anti-hail nets & polyhouses.',
    steps: 'Apply through State Horticulture Department portal with orchard layout & certified nursery invoice.',
    url: 'https://midh.gov.in/',
  },
  {
    name: 'PM Fasal Bima Yojana (PMFBY) & KCC',
    benefit: 'Weather/hailstorm crop insurance cover and low-interest Kisan Credit Card working capital.',
    steps: 'Enroll before seasonal cut-off date via bank branch, CSC, or pmfby.gov.in.',
    url: 'https://pmfby.gov.in/',
  },
]

export const MANDI_PRICES = [
  { mandi: 'Shimla (Dhalli), HP', crop: 'Royal / Gala Apple (Grade A)', min: '₹8,200 / qtl', max: '₹12,500 / qtl', trend: 'Steady' },
  { mandi: 'Azadpur, Delhi', crop: 'Fresh Blueberry (125g Punnet eq.)', min: '₹55,000 / qtl', max: '₹78,000 / qtl', trend: 'High Demand' },
  { mandi: 'Solan, HP', crop: 'Persimmon (Fuyu)', min: '₹9,500 / qtl', max: '₹14,000 / qtl', trend: 'Firm' },
  { mandi: 'Sonipat, Haryana', crop: 'Basmati Paddy / Wheat', min: '₹2,425 / qtl', max: '₹3,950 / qtl', trend: 'Stable' },
]

export const DISEASE_LIBRARY = [
  {
    name: 'Apple Scab (Venturia inaequalis)',
    crop: 'Apple',
    symptoms: 'Olive-green velvety spots on young leaves and dark corky lesions on developing fruit.',
    action: 'Improve canopy airflow, remove fallen infected leaves, and consult our agronomist for stage-safe management.',
  },
  {
    name: 'Blueberry Iron Chlorosis',
    crop: 'Blueberry',
    symptoms: 'Yellowing between green veins on new shoot tips, usually triggered by soil/water pH rising above 5.5.',
    action: 'Test irrigation water & substrate pH immediately; apply chelated iron and acidifying nutrition.',
  },
  {
    name: 'Apple Bitter Pit (Calcium Deficiency)',
    crop: 'Apple',
    symptoms: 'Sunken brown corky spots near the calyx end of apples during late sizing or cold storage.',
    action: 'Run a leaf tissue analysis and maintain uniform drip moisture with Calcium-Boron foliar support.',
  },
  {
    name: 'Root-Knot / Replant Stress',
    crop: 'HDP Orchards & Nursery',
    symptoms: 'Stunted shoot growth, weak feeder roots, and patchy yellowing in replanted orchard blocks.',
    action: 'Use only ELISA/PCR virus-free clonal saplings and rebuild Soil Organic Carbon before replanting.',
  },
]

export const FARMER_STORIES = [
  {
    id: 'story-kotgarh',
    farmer: 'Mahender Singh Chauhan',
    place: 'Kotgarh, Shimla (HP)',
    crop: 'High-Density Gala Apple · 6 Acres',
    before: 'Uneven fruit sizing and bitter-pit storage losses across older blocks.',
    change: 'Switched to periodic Nutrifield Soil + Leaf testing and lab-matched Calcium-Boron + humic care. Achieved cleaner A-grade packout and healthier feeder roots.',
  },
  {
    id: 'story-solan',
    farmer: 'Kavita Verma',
    place: 'Solan, Himachal Pradesh',
    crop: 'Polyhouse Blueberry · 1.5 Acres',
    before: 'Leaf yellowing and slow bush vigor due to unmonitored water pH.',
    change: 'Adopted weekly pH/EC calibration with Nutrifield acidic berry nutrition and virus-free planting stock. Uniform canopy established within one season.',
  },
  {
    id: 'story-sonipat',
    farmer: 'Harish Kumar',
    place: 'Sonipat, Haryana',
    crop: 'Vegetables & Fruit Nursery · 8 Acres',
    before: 'Rising fertilizer bills without knowing exact soil nutrient gaps.',
    change: 'Used Lab-to-Soil profiling to cut excess urea and target Zinc/Boron deficiencies directly, improving soil organic carbon over two crop cycles.',
  },
]

export const FAQS = [
  {
    qEn: 'How do I book a Soil & Leaf Lab test with Nutrifield?',
    aEn: 'Open the Soil Test page, choose your test package, enter your village and mobile number, and submit. You receive an instant reference ID and simple sample-collection instructions.',
    qHi: 'न्यूट्रीफील्ड के साथ मिट्टी और पत्ती की लैब जांच कैसे बुक करें?',
    aHi: 'मिट्टी जांच पेज खोलें, जांच पैकेज चुनें, अपना गांव और मोबाइल नंबर भरें और सबमिट करें। आपको तुरंत रेफरेंस नंबर और सैंपल लेने की सरल विधि मिल जाएगी।',
  },
  {
    qEn: 'Are your High-Density Apple and Blueberry saplings virus-free?',
    aEn: 'Yes. Every mother block and clonal rootstock batch undergoes periodic ELISA/PCR virus indexing and multi-stage phytosanitary checks inside our bio-secure polyhouse nursery.',
    qHi: 'क्या आपके हाई-डेंसिटी सेब और ब्लूबेरी के पौधे वायरस-मुक्त हैं?',
    aHi: 'जी हाँ। हर मदर प्लांट और क्लोनल रूटस्टॉक बैच की नियमित ELISA/PCR वायरस जांच और बायो-सिक्योर पॉलीहाउस में गुणवत्ता जांच होती है।',
  },
  {
    qEn: 'Does Ask AI prescribe chemical pesticide dosages?',
    aEn: 'No. All digital and AI crop guidance is strictly indicative and never recommends pesticide dosages. For plot-specific diagnosis, you can connect directly with our qualified agronomists.',
    qHi: 'क्या एआई सलाह में कीटनाशक की मात्रा बताई जाती है?',
    aHi: 'नहीं। डिजिटल सलाह केवल मार्गदर्शक है और यहाँ कीटनाशक की खुराक नहीं दी जाती। सटीक जांच के लिए हमारे कृषि विशेषज्ञ से सीधे बात करें।',
  },
  {
    qEn: 'How is my personal phone number and farm data protected?',
    aEn: 'We follow India’s Digital Personal Data Protection (DPDP) Act 2023. We never ask for Aadhaar or bank details, mask phone numbers on screen, and let you download or delete your data anytime.',
    qHi: 'मेरा मोबाइल नंबर और खेत का डेटा कैसे सुरक्षित रहता है?',
    aHi: 'हम भारत के DPDP अधिनियम 2023 का पालन करते हैं। हम कभी आधार या बैंक जानकारी नहीं मांगते, और आप कभी भी अपना डेटा डाउनलोड या डिलीट कर सकते हैं।',
  },
]
