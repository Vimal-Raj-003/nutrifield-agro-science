import { useEffect, useState } from 'react'
import { Layout } from './components/Layout'
import type { Lang, RouteKey } from './data/content'
import { HomePage } from './pages/HomePage'
import { ProductsPage } from './pages/ProductsPage'
import { NurseryPage } from './pages/NurseryPage'
import { SoilTestPage } from './pages/SoilTestPage'
import { AskAiWeatherPage } from './pages/AskAiWeatherPage'
import { SmartFarmPage } from './pages/SmartFarmPage'
import { KnowledgePage } from './pages/KnowledgePage'
import { AboutPage, ContactPage } from './pages/AboutContactPage'
import { AccountPage, AdminConsolePage, PrivacyPage } from './pages/AccountPrivacyAdminPages'

function routeFromPath(): RouteKey {
  const p = window.location.pathname.replace(/^\/+|\/+$/g, '')
  const valid: RouteKey[] = [
    'home',
    'products',
    'nursery',
    'soil-test',
    'ask-ai',
    'smart-farm',
    'knowledge',
    'about',
    'contact',
    'account',
    'privacy',
    'admin',
  ]
  return valid.includes(p as RouteKey) ? (p as RouteKey) : 'home'
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [route, setRoute] = useState<RouteKey>(routeFromPath)
  const [farmerUser, setFarmerUser] = useState<{
    name: string
    phoneMasked: string
    village?: string
  } | null>(null)

  useEffect(() => {
    document.documentElement.dataset.lang = lang
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en'
  }, [lang])

  useEffect(() => {
    const onPop = () => setRoute(routeFromPath())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = (next: RouteKey) => {
    setRoute(next)
    const targetUrl = next === 'home' ? '/' : `/${next}`
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl)
    }
  }

  return (
    <Layout
      lang={lang}
      onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
      route={route}
      onNavigate={navigate}
      farmerUser={farmerUser}
    >
      {route === 'home' && <HomePage lang={lang} onNavigate={navigate} />}
      {route === 'products' && <ProductsPage lang={lang} />}
      {route === 'nursery' && <NurseryPage lang={lang} />}
      {route === 'soil-test' && <SoilTestPage lang={lang} />}
      {route === 'ask-ai' && <AskAiWeatherPage lang={lang} onNavigate={navigate} />}
      {route === 'smart-farm' && <SmartFarmPage lang={lang} onNavigate={navigate} />}
      {route === 'knowledge' && <KnowledgePage lang={lang} onNavigate={navigate} />}
      {route === 'about' && <AboutPage lang={lang} />}
      {route === 'contact' && <ContactPage lang={lang} />}
      {route === 'account' && (
        <AccountPage
          lang={lang}
          farmerUser={farmerUser}
          onLogin={setFarmerUser}
          onLogout={() => setFarmerUser(null)}
        />
      )}
      {route === 'privacy' && <PrivacyPage lang={lang} />}
      {route === 'admin' && <AdminConsolePage />}
    </Layout>
  )
}
