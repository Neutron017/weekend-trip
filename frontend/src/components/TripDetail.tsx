import { useState, useEffect } from 'react'
import {
  ArrowLeft, MapPin, Clock, Wallet, Share2, Save,
  CheckCircle, Loader2, CloudSun, Thermometer, Droplets,
  Navigation, Heart
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { TripVariant, Plan, RouteResponse, WeatherResponse } from '../api/types'
import { api } from '../api/client'

// Fix leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function createNumberedIcon(n: number) {
  return L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#22d3ee);display:flex;align-items:center;justify-content:center;color:white;font-size:12px;font-weight:700;box-shadow:0 4px 12px rgba(99,102,241,0.5);border:2px solid rgba(255,255,255,0.3)">${n}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

function createOriginIcon() {
  return L.divIcon({
    className: '',
    html: `<div style="width:20px;height:20px;border-radius:50%;background:#22d3ee;box-shadow:0 0 0 4px rgba(34,211,238,0.3),0 4px 12px rgba(34,211,238,0.5);border:2px solid white"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  })
}

function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (positions.length > 1) {
      map.fitBounds(positions, { padding: [40, 40] })
    } else if (positions.length === 1) {
      map.setView(positions[0], 12)
    }
  }, [positions.join(',')])
  return null
}

interface Props {
  trip: TripVariant
  originLat: number
  originLon: number
  travelDate: string
  onBack: () => void
  isLoggedIn?: boolean
  isFavorited?: boolean
  onFavoriteToggle?: (destId: number, add: boolean) => void
}

export function TripDetail({ trip, originLat, originLon, travelDate, onBack, isLoggedIn, isFavorited = false, onFavoriteToggle }: Props) {
  const [saved, setSaved] = useState<Plan | null>(null)
  const [saving, setSaving] = useState(false)
  const [favActive, setFavActive] = useState(isFavorited)
  const [favLoading, setFavLoading] = useState(false)

  async function handleFav() {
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
  const [route, setRoute] = useState<RouteResponse | null>(null)
  const [weather, setWeather] = useState<WeatherResponse | null>(null)
  const [shareToast, setShareToast] = useState(false)

  const { destination, itinerary, budget, distance_km, over_budget } = trip

  const mapPositions: [number, number][] = [
    [originLat, originLon],
    [destination.lat, destination.lon],
    ...itinerary
      .filter((s) => s.poi.lat && s.poi.lon)
      .map((s) => [s.poi.lat!, s.poi.lon!] as [number, number]),
  ]

  useEffect(() => {
    api.getRoute(originLat, originLon, destination.lat, destination.lon)
      .then(setRoute).catch(() => null)
    api.getWeather(destination.lat, destination.lon, travelDate)
      .then(setWeather).catch(() => null)
  }, [])

  async function handleSave() {
    if (saved) return
    setSaving(true)
    try {
      const plan = await api.savePlan({
        title: `Поездка в ${destination.name}`,
        destination_id: destination.id,
        origin_lat: originLat,
        origin_lon: originLon,
        budget_input: budget.total,
        days: 1,
        transport: 'car',
        interests: [],
        estimated_budget: budget,
        stops: itinerary.map((s) => ({ poi_id: s.poi.id, order: s.order })),
      })
      setSaved(plan)
    } catch {
      // silently fail
    }
    setSaving(false)
  }

  function handleShare() {
    if (saved) {
      const url = `${window.location.origin}/share/${saved.share_token}`
      navigator.clipboard.writeText(url).then(() => {
        setShareToast(true)
        setTimeout(() => setShareToast(false), 2500)
      })
    }
  }

  const polylinePoints: [number, number][] = [
    [originLat, originLon],
    [destination.lat, destination.lon],
  ]

  return (
    <div className="min-h-screen bg-[#080d1a]">
      {/* Header */}
      <div className="sticky top-0 z-50 glass-strong border-b border-white/8 px-6 py-4 flex items-center gap-4">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-white truncate">{destination.name}</h2>
          {destination.region && (
            <p className="text-xs text-gray-500 truncate">{destination.region}</p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={saving || !!saved}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              saved
                ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/30'
                : 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/50'
            } disabled:opacity-60`}
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : saved ? (
              <CheckCircle size={14} />
            ) : (
              <Save size={14} />
            )}
            {saved ? 'Сохранено' : 'Сохранить'}
          </button>
          {saved && (
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/50 transition-all"
            >
              <Share2 size={14} />
              Поделиться
            </button>
          )}
          {isLoggedIn && (
            <button
              onClick={handleFav}
              disabled={favLoading}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                favActive
                  ? 'bg-pink-500/30 text-pink-300 border-pink-500/30'
                  : 'bg-white/8 text-gray-300 border-white/10 hover:border-pink-500/30 hover:text-pink-300'
              } disabled:opacity-60`}
            >
              {favLoading ? <Loader2 size={14} className="animate-spin" /> : <Heart size={14} className={favActive ? 'fill-pink-300' : ''} />}
              {favActive ? 'В избранном' : 'В избранное'}
            </button>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Hero */}
          <div className="glass rounded-3xl overflow-hidden">
            <div className="relative h-40">
              {destination.image_url ? (
                <img src={destination.image_url} alt={destination.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-900/50 to-cyan-900/30" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              {over_budget && (
                <div className="absolute top-3 right-3 bg-orange-500/80 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full">
                  Превышает бюджет ~{((budget.total / budget.total - 1) * 100).toFixed(0)}%
                </div>
              )}
            </div>
            {destination.description && (
              <div className="p-4 text-sm text-gray-400 leading-relaxed">
                {destination.description}
              </div>
            )}
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="glass rounded-2xl p-4 text-center">
              <Navigation size={18} className="text-cyan-400 mx-auto mb-1.5" />
              <div className="text-lg font-bold text-white">{distance_km} км</div>
              <div className="text-xs text-gray-500">до пункта</div>
            </div>
            {route?.duration_min && (
              <div className="glass rounded-2xl p-4 text-center">
                <Clock size={18} className="text-purple-400 mx-auto mb-1.5" />
                <div className="text-lg font-bold text-white">
                  {route.duration_min >= 60
                    ? `${Math.floor(route.duration_min / 60)}ч ${route.duration_min % 60}м`
                    : `${route.duration_min} мин`}
                </div>
                <div className="text-xs text-gray-500">в пути</div>
              </div>
            )}
          </div>

          {/* Weather */}
          {weather?.available && (
            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <CloudSun size={16} className="text-cyan-400" />
                <span className="text-sm font-medium text-gray-300">Погода {travelDate}</span>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <Thermometer size={16} className="text-orange-400" />
                  <span className="text-sm text-white font-semibold">{weather.t_min}° – {weather.t_max}°C</span>
                </div>
                {weather.precipitation_chance != null && (
                  <div className="flex items-center gap-2">
                    <Droplets size={16} className="text-blue-400" />
                    <span className="text-sm text-white font-semibold">{weather.precipitation_chance}%</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Budget breakdown */}
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Wallet size={16} className="text-emerald-400" />
              <span className="text-sm font-medium text-gray-300">Смета</span>
              <span className={`ml-auto text-base font-bold ${over_budget ? 'text-orange-400' : 'text-emerald-400'}`}>
                ~{budget.total.toLocaleString('ru-RU')} ₽
              </span>
            </div>
            <div className="space-y-3">
              {[
                { label: '🚗 Дорога', value: budget.transport, color: '#10b981' },
                { label: '🏠 Жильё', value: budget.lodging, color: '#22d3ee' },
                { label: '🍽️ Еда', value: budget.food, color: '#818cf8' },
                { label: '🎫 Достопримечательности', value: budget.poi, color: '#f472b6' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">{item.label}</span>
                    <span className="text-gray-200 font-medium">{item.value.toLocaleString('ru-RU')} ₽</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full budget-bar"
                      style={{
                        width: `${Math.round((item.value / budget.total) * 100)}%`,
                        background: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Itinerary */}
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={16} className="text-indigo-400" />
              <span className="text-sm font-medium text-gray-300">Маршрут</span>
            </div>
            <div className="space-y-3">
              {itinerary.map((stop, i) => (
                <div key={stop.poi.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-600 to-cyan-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {i + 1}
                    </div>
                    {i < itinerary.length - 1 && (
                      <div className="w-0.5 h-full min-h-4 bg-white/10 mt-1" />
                    )}
                  </div>
                  <div className="pb-3 flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-medium text-sm text-white">{stop.poi.name}</div>
                      <div className="flex items-center gap-2 shrink-0 text-xs text-gray-500">
                        {stop.poi.avg_duration_min > 0 && (
                          <span className="flex items-center gap-1">
                            <Clock size={10} />
                            {stop.poi.avg_duration_min} мин
                          </span>
                        )}
                        {stop.poi.entry_cost > 0 && (
                          <span className="text-cyan-400">{stop.poi.entry_cost} ₽</span>
                        )}
                      </div>
                    </div>
                    {stop.poi.description && (
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed line-clamp-2">
                        {stop.poi.description}
                      </p>
                    )}
                    {stop.poi.kid_friendly && (
                      <span className="mt-1 inline-block text-xs text-yellow-500/80">👨‍👩‍👧 Для детей</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: map */}
        <div className="lg:col-span-3">
          <div className="sticky top-24 h-[calc(100vh-8rem)] min-h-96 glass rounded-3xl overflow-hidden border border-white/8">
            <MapContainer
              center={[destination.lat, destination.lon]}
              zoom={10}
              style={{ height: '100%', width: '100%', background: '#0d1117' }}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com">CARTO</a>'
              />
              <FitBounds positions={mapPositions} />

              {/* Origin */}
              <Marker position={[originLat, originLon]} icon={createOriginIcon()}>
                <Popup>
                  <div className="text-sm font-semibold">📍 Отправная точка</div>
                </Popup>
              </Marker>

              {/* Route line */}
              <Polyline
                positions={polylinePoints}
                pathOptions={{ color: '#6366f1', weight: 2.5, opacity: 0.7, dashArray: '8,8' }}
              />

              {/* Destination */}
              <Marker position={[destination.lat, destination.lon]} icon={createNumberedIcon(0)}>
                <Popup>
                  <div>
                    <div className="font-semibold">{destination.name}</div>
                    {destination.region && <div className="text-xs text-gray-500">{destination.region}</div>}
                  </div>
                </Popup>
              </Marker>

              {/* POI stops */}
              {itinerary
                .filter((s) => s.poi.lat && s.poi.lon)
                .map((stop, i) => (
                  <Marker
                    key={stop.poi.id}
                    position={[stop.poi.lat!, stop.poi.lon!]}
                    icon={createNumberedIcon(i + 1)}
                  >
                    <Popup>
                      <div>
                        <div className="font-semibold text-sm">{stop.poi.name}</div>
                        {stop.poi.description && (
                          <div className="text-xs text-gray-500 mt-1 max-w-48">{stop.poi.description}</div>
                        )}
                        {stop.poi.entry_cost > 0 && (
                          <div className="text-xs font-medium text-cyan-600 mt-1">Вход: {stop.poi.entry_cost} ₽</div>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                ))}
            </MapContainer>
          </div>
        </div>
      </div>

      {/* Share toast */}
      {shareToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 glass-strong px-5 py-3 rounded-2xl border border-emerald-500/30 flex items-center gap-2 text-emerald-300 text-sm font-medium shadow-xl z-50">
          <CheckCircle size={16} />
          Ссылка скопирована!
        </div>
      )}
    </div>
  )
}
