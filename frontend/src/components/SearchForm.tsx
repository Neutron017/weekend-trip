import { useState, useEffect } from 'react'
import {
  MapPin, Wallet, Calendar, Navigation, Users, Gauge,
  Loader2, Search, ChevronDown, Edit3, Check, X
} from 'lucide-react'
import type { Category, RecommendationRequest, Transport } from '../api/types'

interface Props {
  categories: Category[]
  onSearch: (req: RecommendationRequest) => void
  loading: boolean
}

const TRANSPORT_OPTIONS: { value: Transport; label: string; icon: string }[] = [
  { value: 'car', label: 'Автомобиль', icon: '🚗' },
  { value: 'transit', label: 'Транспорт', icon: '🚌' },
  { value: 'walk', label: 'Пешком', icon: '🚶' },
]

const INTEREST_ICONS: Record<string, string> = {
  nature: '🌿', history: '🏛️', food: '🍽️', adventure: '⛰️',
  beach: '🏖️', culture: '🎨', sport: '⚽', relax: '🛁',
  active: '🏃', family: '👨‍👩‍👧', auto: '🚗',
}

// Быстрые города для выбора
const QUICK_CITIES = [
  { name: 'Грозный', lat: 43.3172, lon: 45.6989 },
  { name: 'Москва', lat: 55.7558, lon: 37.6176 },
  { name: 'Санкт-Петербург', lat: 59.9311, lon: 30.3609 },
  { name: 'Краснодар', lat: 45.0355, lon: 38.9753 },
  { name: 'Ростов-на-Дону', lat: 47.2357, lon: 39.7015 },
]

export function SearchForm({ categories, onSearch, loading }: Props) {
  const [budget, setBudget] = useState(5000)
  const [days, setDays] = useState(1)
  const [transport, setTransport] = useState<Transport>('car')
  const [radius, setRadius] = useState(300)
  const [interests, setInterests] = useState<string[]>([])
  const [family, setFamily] = useState(false)

  const [locating, setLocating] = useState(false)
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null)
  const [locationName, setLocationName] = useState('')

  // Режим ручного ввода
  const [manualMode, setManualMode] = useState(false)
  const [manualLat, setManualLat] = useState('')
  const [manualLon, setManualLon] = useState('')
  const [manualName, setManualName] = useState('')
  const [manualError, setManualError] = useState('')

  useEffect(() => {
    locateMe()
  }, [])

  function locateMe() {
    setLocating(true)
    setManualMode(false)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude })
        setLocationName('Моё местоположение')
        setLocating(false)
      },
      () => {
        setCoords({ lat: 43.3172, lon: 45.6989 })
        setLocationName('Грозный (по умолчанию)')
        setLocating(false)
      },
    )
  }

  function applyQuickCity(city: typeof QUICK_CITIES[0]) {
    setCoords({ lat: city.lat, lon: city.lon })
    setLocationName(city.name)
    setManualMode(false)
    setManualError('')
  }

  function applyManual() {
    const lat = parseFloat(manualLat.replace(',', '.'))
    const lon = parseFloat(manualLon.replace(',', '.'))
    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setManualError('Введите корректные координаты')
      return
    }
    setCoords({ lat, lon })
    setLocationName(manualName || `${lat.toFixed(4)}, ${lon.toFixed(4)}`)
    setManualMode(false)
    setManualError('')
  }

  function toggleInterest(slug: string) {
    setInterests((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    )
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!coords) return
    onSearch({
      lat: coords.lat,
      lon: coords.lon,
      budget,
      days,
      transport,
      radius_km: radius,
      interests,
      family,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Location */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
            <MapPin size={16} className="text-indigo-400" />
          </div>
          <span className="text-sm font-medium text-gray-300">Откуда едем</span>
        </div>

        {/* Текущее местоположение */}
        {!manualMode && (
          <>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 bg-white/5 rounded-xl px-4 py-2.5 flex items-center gap-2 border border-white/10">
                {locating ? (
                  <Loader2 size={14} className="text-indigo-400 animate-spin shrink-0" />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 relative" />
                )}
                <span className="text-sm text-gray-300 truncate">
                  {locating ? 'Определяем...' : locationName}
                </span>
                {coords && !locating && (
                  <span className="ml-auto text-xs text-gray-600 shrink-0">
                    {coords.lat.toFixed(3)}, {coords.lon.toFixed(3)}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={locateMe}
                title="Определить автоматически"
                className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 text-gray-400 hover:text-white hover:bg-white/15 flex items-center justify-center transition-colors shrink-0"
              >
                <Navigation size={15} />
              </button>
              <button
                type="button"
                onClick={() => { setManualMode(true); setManualError('') }}
                title="Ввести вручную"
                className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 text-gray-400 hover:text-white hover:bg-white/15 flex items-center justify-center transition-colors shrink-0"
              >
                <Edit3 size={15} />
              </button>
            </div>

            {/* Быстрый выбор города */}
            <div className="flex flex-wrap gap-2">
              {QUICK_CITIES.map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => applyQuickCity(city)}
                  className={`px-3 py-1 rounded-full text-xs border transition-all ${
                    locationName === city.name
                      ? 'bg-indigo-600/40 border-indigo-500/60 text-indigo-200'
                      : 'bg-white/5 border-white/10 text-gray-500 hover:text-gray-300 hover:border-white/20'
                  }`}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Ручной ввод */}
        {manualMode && (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Название (необязательно)"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Широта (напр. 43.317)"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
              />
              <input
                type="text"
                placeholder="Долгота (напр. 45.699)"
                value={manualLon}
                onChange={(e) => setManualLon(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
              />
            </div>
            {manualError && (
              <p className="text-xs text-red-400">{manualError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={applyManual}
                className="flex-1 py-2 rounded-xl bg-indigo-600/40 border border-indigo-500/40 text-indigo-200 text-sm flex items-center justify-center gap-1.5 hover:bg-indigo-600/60 transition-colors"
              >
                <Check size={14} />
                Применить
              </button>
              <button
                type="button"
                onClick={() => { setManualMode(false); setManualError('') }}
                className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 text-sm flex items-center justify-center gap-1.5 hover:bg-white/10 transition-colors"
              >
                <X size={14} />
                Отмена
              </button>
            </div>
            {/* Быстрый выбор в ручном режиме тоже */}
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_CITIES.map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => applyQuickCity(city)}
                  className="px-3 py-1 rounded-full text-xs border bg-white/5 border-white/10 text-gray-500 hover:text-gray-300 hover:border-white/20 transition-all"
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Budget + Days */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <Wallet size={16} className="text-emerald-400" />
            </div>
            <span className="text-sm font-medium text-gray-300">Бюджет</span>
          </div>
          <div className="text-2xl font-bold gradient-text mb-3">
            {budget.toLocaleString('ru-RU')} ₽
          </div>
          <input
            type="range"
            min={500}
            max={50000}
            step={500}
            value={budget}
            onChange={(e) => setBudget(+e.target.value)}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>500 ₽</span>
            <span>50 000 ₽</span>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Calendar size={16} className="text-purple-400" />
            </div>
            <span className="text-sm font-medium text-gray-300">Дней</span>
          </div>
          <div className="flex gap-2 mt-1">
            {[1, 2, 3].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`flex-1 py-3 rounded-xl font-semibold text-lg transition-all ${
                  days === d
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="text-xs text-gray-500 mt-2 text-center">
            {days === 1 ? 'Однодневная вылазка' : days === 2 ? 'Выходные' : 'Длинные выходные'}
          </div>
        </div>
      </div>

      {/* Transport */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
            <Navigation size={16} className="text-cyan-400" />
          </div>
          <span className="text-sm font-medium text-gray-300">Транспорт</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {TRANSPORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTransport(opt.value)}
              className={`py-3 rounded-xl text-sm font-medium flex flex-col items-center gap-1.5 transition-all ${
                transport === opt.value
                  ? 'bg-cyan-600/30 border border-cyan-500/50 text-cyan-300 shadow-md'
                  : 'bg-white/5 border border-white/5 text-gray-400 hover:border-white/15'
              }`}
            >
              <span className="text-xl">{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Radius */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
              <Gauge size={16} className="text-orange-400" />
            </div>
            <span className="text-sm font-medium text-gray-300">Радиус поиска</span>
          </div>
          <span className="text-sm font-bold text-orange-400">{radius} км</span>
        </div>
        <input
          type="range"
          min={50}
          max={1000}
          step={50}
          value={radius}
          onChange={(e) => setRadius(+e.target.value)}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>50 км</span>
          <span>1000 км</span>
        </div>
      </div>

      {/* Interests */}
      {categories.length > 0 && (
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center">
              <ChevronDown size={16} className="text-pink-400" />
            </div>
            <span className="text-sm font-medium text-gray-300">Интересы</span>
            {interests.length > 0 && (
              <span className="ml-auto text-xs bg-indigo-600/40 text-indigo-300 px-2 py-0.5 rounded-full">
                {interests.length} выбрано
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleInterest(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5 border transition-all cursor-pointer hover:scale-105 ${
                  interests.includes(cat.slug)
                    ? 'bg-indigo-600/40 border-indigo-500/60 text-indigo-200'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                }`}
              >
                <span>{INTEREST_ICONS[cat.slug] || '✨'}</span>
                <span>{cat.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Family toggle */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center shrink-0">
              <Users size={16} className="text-yellow-400" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-gray-300">Семья с детьми</div>
              <div className="text-xs text-gray-500">Только kid-friendly места</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFamily(!family)}
            className={`relative w-12 h-6 rounded-full transition-colors shrink-0 p-0 ${family ? 'bg-yellow-500' : 'bg-white/10'}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                family ? 'translate-x-[22px]' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || !coords}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-semibold text-lg flex items-center justify-center gap-3 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50"
      >
        {loading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            <span>Ищем маршруты...</span>
          </>
        ) : (
          <>
            <Search size={20} />
            <span>Найти поездки</span>
          </>
        )}
      </button>
    </form>
  )
}
