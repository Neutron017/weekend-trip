import { useState, useEffect } from 'react'
import {
  MapPin, AlertTriangle, Star, ChevronRight,
  CloudSun, Thermometer, Droplets, Heart, Clock
} from 'lucide-react'
import type { TripVariant, WeatherResponse } from '../api/types'
import { api } from '../api/client'

interface Props {
  trip: TripVariant
  index: number
  travelDate: string
  onSelect: (trip: TripVariant) => void
  isLoggedIn: boolean
  isFavorited?: boolean
  onFavoriteToggle?: (destId: number, add: boolean) => void
}

function BudgetBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-500">{label}</span>
        <span className="text-gray-400 font-medium">{value.toLocaleString('ru-RU')} ₽</span>
      </div>
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <div className="h-full rounded-full budget-bar" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

const RANK_LABELS = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣']

export function TripCard({ trip, index, travelDate, onSelect, isLoggedIn, isFavorited = false, onFavoriteToggle }: Props) {
  const [weather, setWeather] = useState<WeatherResponse | null>(null)
  const [favActive, setFavActive] = useState(isFavorited)
  const [favLoading, setFavLoading] = useState(false)

  useEffect(() => { setFavActive(isFavorited) }, [isFavorited])

  useEffect(() => {
    api.getWeather(trip.destination.lat, trip.destination.lon, travelDate)
      .then(setWeather).catch(() => null)
  }, [trip.destination.lat, trip.destination.lon, travelDate])

  const { destination, budget, distance_km, over_budget, itinerary, score } = trip

  async function handleFav(e: React.MouseEvent) {
    e.stopPropagation()
    if (!isLoggedIn) return
    setFavLoading(true)
    try {
      if (favActive) {
        await api.removeFavorite(destination.id)
        setFavActive(false)
        onFavoriteToggle?.(destination.id, false)
      } else {
        await api.addFavorite(destination.id)
        setFavActive(true)
        onFavoriteToggle?.(destination.id, true)
      }
    } catch {}
    setFavLoading(false)
  }

  return (
    <div
      className={`glass rounded-3xl overflow-hidden card-hover cursor-pointer border border-white/8 slide-up stagger-${Math.min(index + 1, 5)}`}
      onClick={() => onSelect(trip)}
      style={{ opacity: 0 }}
    >
      {/* Hero */}
      <div className="relative h-48 overflow-hidden">
        {destination.image_url ? (
          <img src={destination.image_url} alt={destination.name} className="w-full h-full object-cover" />
        ) : (
          <div
            className="w-full h-full"
            style={{ background: `linear-gradient(135deg, hsl(${(index * 55 + 210) % 360}deg 50% 18%), hsl(${(index * 55 + 270) % 360}deg 50% 12%))` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Top row */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
          <span className="text-sm bg-black/50 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/15 font-medium">
            {RANK_LABELS[index] || `#${index + 1}`}
          </span>
          <div className="flex gap-2 items-start">
            {over_budget && (
              <span className="flex items-center gap-1 text-xs bg-orange-500/80 backdrop-blur-sm text-white px-2.5 py-1 rounded-full">
                <AlertTriangle size={10} />
                Дороговато
              </span>
            )}
            {isLoggedIn && (
              <button
                onClick={handleFav}
                disabled={favLoading}
                className={`w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-sm border transition-all ${
                  favActive
                    ? 'bg-pink-500/80 border-pink-400/50 text-white'
                    : 'bg-black/50 border-white/15 text-white/70 hover:border-pink-400/50 hover:text-pink-400'
                }`}
              >
                <Heart size={14} className={favActive ? 'fill-white' : ''} />
              </button>
            )}
          </div>
        </div>

        {/* Score */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/10">
          <Star size={11} className="text-yellow-400 fill-yellow-400" />
          <span className="text-xs text-white font-medium">{(score * 10).toFixed(1)}</span>
        </div>

        {/* Name */}
        <div className="absolute bottom-3 left-3">
          <h3 className="text-xl font-bold text-white leading-tight">{destination.name}</h3>
          {destination.region && (
            <div className="flex items-center gap-1 text-xs text-gray-300 mt-0.5">
              <MapPin size={10} />
              <span>{destination.region}</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center py-2 rounded-xl bg-white/4">
            <div className="text-xs text-gray-600 mb-0.5">Расстояние</div>
            <div className="text-sm font-semibold text-gray-200">{distance_km} км</div>
          </div>
          <div className="text-center py-2 rounded-xl bg-white/4">
            <div className="text-xs text-gray-600 mb-0.5">Смета</div>
            <div className={`text-sm font-semibold ${over_budget ? 'text-orange-400' : 'text-emerald-400'}`}>
              ~{budget.total.toLocaleString('ru-RU')} ₽
            </div>
          </div>
          <div className="text-center py-2 rounded-xl bg-white/4">
            <div className="text-xs text-gray-600 mb-0.5">Мест</div>
            <div className="text-sm font-semibold text-gray-200">{itinerary.length}</div>
          </div>
        </div>

        {/* Weather */}
        {weather?.available && (
          <div className="flex items-center gap-3 bg-white/4 rounded-xl px-3 py-2">
            <CloudSun size={15} className="text-cyan-400 shrink-0" />
            <span className="flex items-center gap-1 text-xs text-gray-300">
              <Thermometer size={11} className="text-orange-400" />
              {weather.t_min}°–{weather.t_max}°C
            </span>
            {weather.precipitation_chance != null && (
              <span className="flex items-center gap-1 text-xs text-gray-300">
                <Droplets size={11} className="text-blue-400" />
                {weather.precipitation_chance}%
              </span>
            )}
          </div>
        )}

        {/* Budget bars */}
        <div className="space-y-1.5">
          <BudgetBar label="Дорога" value={budget.transport} total={budget.total} color="#10b981" />
          <BudgetBar label="Жильё" value={budget.lodging} total={budget.total} color="#22d3ee" />
          <BudgetBar label="Еда" value={budget.food} total={budget.total} color="#818cf8" />
          <BudgetBar label="Места" value={budget.poi} total={budget.total} color="#f472b6" />
        </div>

        {/* Top POIs */}
        {itinerary.length > 0 && (
          <div className="space-y-1.5">
            {itinerary.slice(0, 3).map((stop, i) => (
              <div key={stop.poi.id} className="flex items-center gap-2 text-xs">
                <span className="w-4 h-4 rounded-full bg-indigo-600/40 text-indigo-300 flex items-center justify-center font-medium shrink-0">
                  {i + 1}
                </span>
                <span className="text-gray-400 truncate flex-1">{stop.poi.name}</span>
                {stop.poi.avg_duration_min > 0 && (
                  <span className="flex items-center gap-0.5 text-gray-600 shrink-0">
                    <Clock size={9} />
                    {stop.poi.avg_duration_min}м
                  </span>
                )}
              </div>
            ))}
            {itinerary.length > 3 && (
              <div className="text-xs text-gray-600 pl-6">+{itinerary.length - 3} мест</div>
            )}
          </div>
        )}

        {/* CTA */}
        <button
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600/30 to-cyan-600/30 border border-indigo-500/25 text-indigo-200 text-sm font-medium flex items-center justify-center gap-2 hover:from-indigo-600/50 hover:to-cyan-600/50 transition-all"
          onClick={(e) => { e.stopPropagation(); onSelect(trip) }}
        >
          Открыть план
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
