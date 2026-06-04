import { useState, useEffect } from 'react'
import {
  Compass, Sparkles, TrendingUp, AlertCircle,
  MapPin, Zap, Shield, Heart
} from 'lucide-react'
import { SearchForm } from './components/SearchForm'
import { TripCard } from './components/TripCard'
import { TripDetail } from './components/TripDetail'
import { AuthModal } from './components/AuthModal'
import { UserMenu } from './components/UserMenu'
import { FavoritesPanel } from './components/FavoritesPanel'
import { AdminPanel } from './components/AdminPanel'
import { api } from './api/client'
import { useAuthState } from './store/auth'
import type { Category, TripVariant, RecommendationRequest } from './api/types'
import './index.css'

type View = 'home' | 'results' | 'detail'

function SkeletonCard() {
  return (
    <div className="glass rounded-3xl overflow-hidden border border-white/8">
      <div className="h-48 shimmer" />
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-3 gap-2">{[0,1,2].map(i => <div key={i} className="h-12 rounded-xl shimmer"/>)}</div>
        <div className="space-y-1.5">{[0,1,2,3].map(i => <div key={i} className="h-2 rounded-full shimmer"/>)}</div>
        <div className="h-9 rounded-xl shimmer"/>
      </div>
    </div>
  )
}

function StatBadge({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 px-4 py-3 glass rounded-2xl border border-white/8">
      <span className="text-xl">{icon}</span>
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-sm font-bold text-white">{value}</div>
      </div>
    </div>
  )
}

export default function App() {
  const [view, setView] = useState<View>('home')
  const [categories, setCategories] = useState<Category[]>([])
  const [results, setResults] = useState<TripVariant[]>([])
  const [selectedTrip, setSelectedTrip] = useState<TripVariant | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastReq, setLastReq] = useState<RecommendationRequest | null>(null)
  const [favIds, setFavIds] = useState<Set<number>>(new Set())

  const [showAuth, setShowAuth] = useState(false)
  const [showFavs, setShowFavs] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)

  const auth = useAuthState()
  const travelDate = getNextWeekend()

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => null)
  }, [])

  useEffect(() => {
    if (auth.user) {
      api.getFavorites()
        .then(favs => setFavIds(new Set(favs.map(f => f.id))))
        .catch(() => null)
    } else {
      setFavIds(new Set())
    }
  }, [auth.user])

  async function handleSearch(req: RecommendationRequest) {
    setLoading(true); setError(null); setLastReq(req); setView('results')
    try {
      const trips = await api.getRecommendations(req)
      setResults(trips)
      if (!trips.length) setError('Ничего не нашли. Попробуйте увеличить радиус или бюджет.')
    } catch {
      setError('Не удалось загрузить рекомендации. Проверьте, запущен ли бэкенд.')
    }
    setLoading(false)
  }

  function handleFavToggle(destId: number, add: boolean) {
    setFavIds(prev => {
      const next = new Set(prev)
      add ? next.add(destId) : next.delete(destId)
      return next
    })
  }

  if (view === 'detail' && selectedTrip && lastReq) {
    return (
      <>
        <TripDetail
          trip={selectedTrip}
          originLat={lastReq.lat}
          originLon={lastReq.lon}
          travelDate={travelDate}
          onBack={() => setView('results')}
          isLoggedIn={!!auth.user}
          isFavorited={favIds.has(selectedTrip.destination.id)}
          onFavoriteToggle={handleFavToggle}
        />
        {showAuth && <AuthModal onClose={() => setShowAuth(false)} auth={auth} />}
      </>
    )
  }

  return (
    <div className="min-h-screen bg-[#060b17]">
      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-700/10 blur-[100px]" />
        <div className="absolute top-1/2 -right-40 w-[400px] h-[400px] rounded-full bg-cyan-700/8 blur-[80px]" />
        <div className="absolute -bottom-20 left-1/3 w-[400px] h-[300px] rounded-full bg-purple-700/6 blur-[80px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-white/6 backdrop-blur-xl bg-[#060b17]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <button onClick={() => setView('home')} className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Compass size={18} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-white text-base leading-none">WeekendTrip</div>
              <div className="text-[10px] text-gray-500 leading-none mt-0.5">powered by AI</div>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-1 ml-6">
            {[
              { label: 'Поиск', onClick: () => setView('home') },
              { label: 'Результаты', onClick: () => results.length && setView('results'), disabled: !results.length },
            ].map(item => (
              <button
                key={item.label}
                onClick={item.onClick}
                disabled={item.disabled}
                className="px-3 py-1.5 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-600 bg-white/4 px-3 py-1.5 rounded-full border border-white/6">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {travelDate}
            </div>
            <UserMenu
              auth={auth}
              onFavorites={() => setShowFavs(true)}
              onAdmin={() => setShowAdmin(true)}
              onShowAuth={() => setShowAuth(true)}
            />
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">

        {/* HOME */}
        {view === 'home' && (
          <div className="py-10">
            {/* Hero */}
            <div className="text-center mb-12 max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-indigo-600/15 border border-indigo-500/25 text-indigo-300 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
                <Sparkles size={12} />
                Умный планировщик выходного дня
              </div>
              <h1 className="text-5xl sm:text-6xl font-bold text-white leading-[1.1] mb-5">
                Твой идеальный
                <br />
                <span className="gradient-text">уик-энд</span> начинается здесь
              </h1>
              <p className="text-gray-400 text-lg leading-relaxed max-w-xl mx-auto">
                ИИ-планировщик выходного дня. Укажи бюджет и интересы —
                получи маршруты с погодой, сметой и картой за секунды.
              </p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10 max-w-2xl mx-auto">
              <StatBadge icon="🗺️" label="Направлений" value="30+" />
              <StatBadge icon="⚡" label="До результатов" value="< 2 сек" />
              <StatBadge icon="🌤️" label="Прогноз погоды" value="16 дней" />
              <StatBadge icon="💰" label="Точность сметы" value="±15%" />
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Features column */}
              <div className="lg:col-span-2 space-y-4">
                <div className="glass rounded-3xl p-6 border border-white/8">
                  <h2 className="text-lg font-bold text-white mb-4">Как это работает</h2>
                  <div className="space-y-4">
                    {[
                      { icon: <MapPin size={16} className="text-cyan-400" />, title: 'Укажи где ты', desc: 'Автоопределение или выбери город из списка' },
                      { icon: <Zap size={16} className="text-yellow-400" />, title: 'Задай параметры', desc: 'Бюджет, дни, транспорт, интересы — всё в одном экране' },
                      { icon: <Sparkles size={16} className="text-indigo-400" />, title: 'Получи маршруты', desc: '3–5 вариантов с картой, погодой и детальной сметой' },
                      { icon: <Heart size={16} className="text-pink-400" />, title: 'Сохрани и поделись', desc: 'Авторизуйся чтобы добавлять в избранное и шарить планы' },
                    ].map((f, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center shrink-0 mt-0.5">
                          {f.icon}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-white">{f.title}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{f.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {!auth.user && (
                  <div className="glass rounded-3xl p-5 border border-indigo-500/20 bg-indigo-600/5">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield size={14} className="text-indigo-400" />
                      <span className="text-sm font-medium text-indigo-300">Зарегистрируйся бесплатно</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">
                      Сохраняй избранные места, шари планы с друзьями и управляй своими поездками.
                    </p>
                    <button
                      onClick={() => setShowAuth(true)}
                      className="w-full py-2 rounded-xl bg-indigo-600/40 border border-indigo-500/40 text-indigo-200 text-sm font-medium hover:bg-indigo-600/60 transition-colors"
                    >
                      Создать аккаунт →
                    </button>
                  </div>
                )}
              </div>

              {/* Search form */}
              <div className="lg:col-span-3">
                <SearchForm categories={categories} onSearch={handleSearch} loading={loading} />
              </div>
            </div>
          </div>
        )}

        {/* RESULTS */}
        {view === 'results' && (
          <div className="py-8 pb-16">
            <div className="flex items-center gap-4 mb-6">
              <button onClick={() => setView('home')} className="text-sm text-gray-500 hover:text-white transition-colors flex items-center gap-1">
                ← Назад
              </button>
              <div>
                <h2 className="font-bold text-white text-xl">
                  {loading ? 'Подбираем маршруты...' : `Найдено: ${results.length} вариантов`}
                </h2>
                {lastReq && (
                  <p className="text-xs text-gray-600">
                    Радиус {lastReq.radius_km} км · до {lastReq.budget.toLocaleString('ru-RU')} ₽ · {lastReq.days} {lastReq.days === 1 ? 'день' : 'дня'}
                    {lastReq.family ? ' · 👨‍👩‍👧 семья' : ''}
                  </p>
                )}
              </div>
              {!auth.user && (
                <button
                  onClick={() => setShowAuth(true)}
                  className="ml-auto hidden sm:flex items-center gap-2 text-xs text-indigo-300 bg-indigo-600/20 border border-indigo-500/25 px-3 py-1.5 rounded-xl hover:bg-indigo-600/35 transition-colors"
                >
                  <Heart size={12} />
                  Войди чтобы сохранять
                </button>
              )}
            </div>

            {error && (
              <div className="glass rounded-2xl p-4 border border-orange-500/20 flex items-start gap-3 mb-6">
                <AlertCircle size={16} className="text-orange-400 shrink-0 mt-0.5" />
                <p className="text-sm text-orange-300">{error}</p>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {[0,1,2,3].map(i => <SkeletonCard key={i} />)}
              </div>
            ) : results.length > 0 ? (
              <>
                <div className="flex items-center gap-2 mb-4 text-xs text-gray-600">
                  <TrendingUp size={13} />
                  Сортировано по релевантности · интересы + бюджет
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {results.map((trip, i) => (
                    <TripCard
                      key={trip.destination.id}
                      trip={trip}
                      index={i}
                      travelDate={travelDate}
                      onSelect={(t) => { setSelectedTrip(t); setView('detail') }}
                      isLoggedIn={!!auth.user}
                      isFavorited={favIds.has(trip.destination.id)}
                      onFavoriteToggle={handleFavToggle}
                    />
                  ))}
                </div>
              </>
            ) : !error ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🗺️</div>
                <p className="text-gray-500">Ничего не найдено в этом радиусе</p>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} auth={auth} />}
      {showFavs && auth.user && (
        <FavoritesPanel
          onClose={() => setShowFavs(false)}
          onSelect={() => {
            setShowFavs(false)
          }}
        />
      )}
      {showAdmin && auth.user?.role === 'admin' && (
        <AdminPanel onClose={() => setShowAdmin(false)} categories={categories} />
      )}
    </div>
  )
}

function getNextWeekend(): string {
  const today = new Date()
  const day = today.getDay()
  const daysUntilSat = day === 6 ? 7 : (6 - day) || 7
  const saturday = new Date(today)
  saturday.setDate(today.getDate() + daysUntilSat)
  return saturday.toISOString().split('T')[0]
}
