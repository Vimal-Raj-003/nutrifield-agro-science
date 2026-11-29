import {
  ArrowRight,
  Bot,
  CheckCircle2,
  FlaskConical,
  Leaf,
  Microscope,
  ShieldCheck,
  Sprout,
  Tractor,
  Users,
} from 'lucide-react'
import {
  COPY,
  FARMER_STORIES,
  NURSERY_PLANTS,
  PRODUCTS,
  type Lang,
  type RouteKey,
} from '../data/content'

interface Props {
  lang: Lang
  onNavigate: (r: RouteKey) => void
}

const TILE_ICONS = [FlaskConical, Bot, Sprout, Users]

export function HomePage({ lang, onNavigate }: Props) {
  const t = COPY[lang]

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section — Mobile-First, Trustworthy, Real Himachal High-Density Apple Orchard */}
      <section className="relative overflow-hidden bg-[#14532D] text-white">
        <div className="absolute inset-0">
          <img
            src="/images/photos/hero-apple-orchard.jpg"
            alt="High-density apple orchard in Shimla, Himachal Pradesh"
            className="w-full h-full object-cover object-center opacity-40"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, rgba(14,42,29,0.92) 0%, rgba(20,83,45,0.78) 55%, rgba(20,83,45,0.45) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 animate-gentle-grow">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-[#A3D65C]/40 text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3D65C]">
              <Leaf className="w-3.5 h-3.5" />
              <span>{t.hero.badge}</span>
            </span>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] text-white">
              {t.hero.title}
            </h1>

            <p className="text-base sm:text-lg text-[#EEF5EA]/90 max-w-xl leading-relaxed">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('ask-ai')}
                className="min-h-[50px] px-7 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-bold text-sm sm:text-base inline-flex items-center gap-2 shadow-lg transition-colors cursor-pointer"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="min-h-[50px] px-6 rounded-full bg-white/12 hover:bg-white/22 border border-white/35 text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>{t.hero.ctaSecondary}</span>
              </button>
            </div>

            <p className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#A3D65C] font-medium pt-1">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t.hero.trustLine}</span>
            </p>
          </div>

          {/* Right Highlight Card: Official Smart Farmers Badge + 4 Pillars Snapshot */}
          <div className="lg:col-span-5">
            <div className="rounded-[14px] bg-[#FBFCF8] text-[#0E2A1D] p-5 sm:p-6 shadow-2xl border border-[#A3D65C]/40 space-y-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/images/brand/nutrifield-badge.jpg"
                  alt="Nutrifield Smart Farmers"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#1E7A43] shrink-0 bg-black"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E7A43]">
                    {lang === 'hi' ? 'मिट्टी से फसल तक' : 'SOIL TO HARVEST'}
                  </p>
                  <h2 className="font-heading text-xl font-semibold text-[#0E2A1D]">
                    {lang === 'hi' ? 'स्मार्ट बागवानी इकोसिस्टम' : 'Complete Orchard Ecosystem'}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
                {[
                  { icon: Sprout, label: lang === 'hi' ? 'वायरस-मुक्त सेब व ब्लूबेरी पौधे' : 'Virus-Free HDP Nursery' },
                  { icon: Microscope, label: lang === 'hi' ? 'मिट्टी व पत्ती लैब टेस्ट' : 'Soil & Leaf Lab' },
                  { icon: Leaf, label: lang === 'hi' ? 'विशेष फसल पोषण' : 'Specialty Nutrition' },
                  { icon: Tractor, label: lang === 'hi' ? 'स्प्रेयर व आधुनिक उपकरण' : 'Orchard Machinery' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.label}
                      className="p-3 rounded-[14px] bg-[#EEF5EA] flex items-center gap-2 font-semibold text-[#14532D]"
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#1E7A43]" />
                      <span className="leading-snug">{item.label}</span>
                    </div>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('soil-test')}
                className="w-full min-h-[48px] rounded-full bg-[#14532D] hover:bg-[#1E7A43] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                {lang === 'hi' ? 'मिट्टी की जांच बुक करें →' : 'Book Soil & Leaf Lab Test →'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Big Farmer Quick Tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 sm:-mt-10 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.quickTiles.map((tile, idx) => {
            const Icon = TILE_ICONS[idx] || Sprout
            return (
              <button
                key={tile.route}
                type="button"
                onClick={() => onNavigate(tile.route)}
                className="group text-left p-5 rounded-[14px] bg-white border border-[#14532D]/15 shadow-md hover:shadow-lg hover:border-[#1E7A43] transition-all cursor-pointer flex items-start gap-4 min-h-[108px]"
              >
                <span className="w-12 h-12 rounded-[14px] bg-[#EEF5EA] text-[#14532D] group-hover:bg-[#14532D] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <Icon className="w-6 h-6" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-heading text-lg font-semibold text-[#0E2A1D] group-hover:text-[#14532D]">
                    {tile.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#0E2A1D]/70 leading-snug">{tile.desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Test. Match. Nourish. — How Nutrifield Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-[14px] bg-[#EEF5EA] border border-[#14532D]/12 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
              {lang === 'hi' ? 'लैब से खेत तक' : 'FROM LAB TO FIELD ACTION'}
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[#0E2A1D]">
              {lang === 'hi' ? 'जांच करें। सही पोषण चुनें। बेहतर उगाएं।' : 'Test. Match. Nourish.'}
            </h2>
            <p className="text-sm sm:text-base text-[#0E2A1D]/80 leading-relaxed">
              {lang === 'hi'
                ? 'अंदाजे से खाद डालना बंद करें। हमारी मिट्टी और पत्ती जांच से सटीक पोषक तत्व और ऑर्गेनिक कार्बन की स्थिति जानें।'
                : 'Stop guessing. Our periodic Soil & Leaf lab testing measures NPK, Soil Organic Carbon (SOC), and micronutrients—turning lab numbers into clear, field-ready actions.'}
            </p>
            <div className="space-y-2.5 text-sm">
              {[
                'Periodic Soil Organic Carbon (SOC) & pH tracking',
                'Certified virus-free HDP Apple, Blueberry & Persimmon saplings',
                'Targeted chelated & organic-first orchard nutrition',
              ].map((pt) => (
                <div key={pt} className="flex items-center gap-2.5 font-medium text-[#14532D]">
                  <CheckCircle2 className="w-5 h-5 text-[#1E7A43] shrink-0" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('soil-test')}
                className="min-h-[48px] px-6 rounded-full bg-[#14532D] hover:bg-[#1E7A43] text-white text-sm font-bold cursor-pointer"
              >
                {lang === 'hi' ? 'रिपोर्ट कैलकुलेटर आज़माएं' : 'Try Soil Report Calculator'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="min-h-[48px] px-6 rounded-full bg-white border border-[#14532D]/25 text-[#14532D] text-sm font-bold hover:bg-[#FBFCF8] cursor-pointer"
              >
                {lang === 'hi' ? 'हमारी लैब देखें' : 'See Our Lab & R&D'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-3.5">
            <img
              src="/images/photos/soil-testing-lab.jpg"
              alt="Nutrifield Soil and Leaf Testing Laboratory"
              className="w-full h-44 sm:h-56 object-cover rounded-[14px] shadow-md"
            />
            <img
              src="/images/photos/blueberry-orchard.jpg"
              alt="High-value Blueberry Polyhouse Orchard"
              className="w-full h-44 sm:h-56 object-cover rounded-[14px] shadow-md"
            />
            <img
              src="/images/photos/hdp-nursery.jpg"
              alt="Bio-secure Certified HDP Plant Nursery"
              className="w-full h-44 sm:h-56 object-cover rounded-[14px] shadow-md"
            />
            <img
              src="/images/photos/smart-farmer-orchard.jpg"
              alt="Progressive Himachal Orchard Farmer with Smart Farm App"
              className="w-full h-44 sm:h-56 object-cover rounded-[14px] shadow-md"
            />
          </div>
        </div>
      </section>

      {/* Featured HDP Nursery & Specialty Nutrition Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
              HORTICULTURE CATALOG
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[#0E2A1D]">
              {lang === 'hi' ? 'प्रमुख पौधे, पोषण व उपकरण' : 'Popular Saplings, Nutrition & Tools'}
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onNavigate('nursery')}
              className="min-h-[44px] px-4 rounded-full bg-[#EEF5EA] text-[#14532D] text-sm font-bold hover:bg-[#14532D] hover:text-white transition-colors cursor-pointer"
            >
              All Nursery Plants
            </button>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="min-h-[44px] px-4 rounded-full bg-[#14532D] text-white text-sm font-bold hover:bg-[#1E7A43] transition-colors cursor-pointer"
            >
              All Products
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {NURSERY_PLANTS.slice(0, 3).map((plant) => (
            <div
              key={plant.id}
              className="rounded-[14px] bg-white border border-[#14532D]/14 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              <img src={plant.image} alt={plant.name} className="w-full h-48 object-cover" />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF5EA] text-[#14532D] text-[11px] font-bold">
                    {plant.category}
                  </span>
                  <h3 className="font-heading text-xl font-semibold text-[#0E2A1D]">{plant.name}</h3>
                  <p className="text-xs text-[#1E7A43] font-semibold">{plant.rootstock}</p>
                  <p className="text-xs text-[#0E2A1D]/70">Planting: {plant.plantingTime}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('nursery')}
                  className="w-full min-h-[46px] rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] text-sm font-bold cursor-pointer"
                >
                  Check availability
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          {PRODUCTS.slice(0, 3).map((prod) => (
            <div
              key={prod.id}
              className="rounded-[14px] bg-white border border-[#14532D]/14 p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF5EA] text-[#14532D] text-[11px] font-bold">
                  {prod.category}
                </span>
                <h3 className="font-heading text-xl font-semibold text-[#0E2A1D]">{prod.name}</h3>
                <p className="text-sm text-[#0E2A1D]/75 leading-relaxed">{prod.summary}</p>
                <p className="text-xs font-semibold text-[#1E7A43]">Crops: {prod.crops}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="w-full min-h-[46px] rounded-full border-2 border-[#14532D] text-[#14532D] hover:bg-[#14532D] hover:text-white text-sm font-bold transition-colors cursor-pointer"
              >
                View details &amp; enquire
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Farmer Success Stories Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E7A43]">
              REAL ORCHARD RESULTS
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[#0E2A1D]">
              {lang === 'hi' ? 'किसान अनुभव' : 'Trusted by Progressive Growers'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="text-sm font-bold text-[#14532D] hover:underline cursor-pointer"
          >
            All stories →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FARMER_STORIES.map((s) => (
            <article
              key={s.id}
              className="rounded-[14px] bg-white border border-[#14532D]/14 p-5 space-y-3 shadow-xs"
            >
              <div>
                <h3 className="font-heading text-lg font-semibold text-[#0E2A1D]">{s.farmer}</h3>
                <p className="text-xs font-semibold text-[#1E7A43]">
                  {s.place} · {s.crop}
                </p>
              </div>
              <p className="text-xs text-[#0E2A1D]/70">
                <strong>Challenge:</strong> {s.before}
              </p>
              <p className="text-sm text-[#0E2A1D]/90 leading-relaxed">
                <strong>What changed:</strong> {s.change}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-[14px] bg-[#14532D] text-white p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-heading text-2xl sm:text-4xl font-semibold">
              {lang === 'hi'
                ? 'नए सेब या ब्लूबेरी बाग़ की योजना बना रहे हैं?'
                : 'Planning a Commercial HDP Orchard or Soil Health Program?'}
            </h2>
            <p className="text-sm sm:text-base text-[#EEF5EA]/85">
              Speak directly with our Shimla &amp; Sonipat agronomy team for certified saplings, lab testing, and orchard tools.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[50px] px-7 rounded-full bg-[#F2B705] hover:bg-[#dfa704] text-[#0E2A1D] font-bold text-sm cursor-pointer"
            >
              Talk to an Agronomist
            </button>
            <button
              type="button"
              onClick={() => onNavigate('smart-farm')}
              className="min-h-[50px] px-6 rounded-full bg-white/12 border border-white/30 text-white font-bold text-sm hover:bg-white/20 cursor-pointer"
            >
              Explore Smart Farm AI
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
