import { useState, useEffect } from 'react'
import { X, Plus, Trash2, Loader2, MapPin, Shield, ChevronDown, ChevronUp } from 'lucide-react'
import type { Destination, Category } from '../api/types'
import { api } from '../api/client'

interface Props {
  onClose: () => void
  categories: Category[]
}

export function AdminPanel({ onClose, categories }: Props) {
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [showAddDest, setShowAddDest] = useState(false)
  const [showAddPOI, setShowAddPOI] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  // Форма нового направления
  const [destForm, setDestForm] = useState({
    name: '', region: '', lat: '', lon: '',
    description: '', image_url: '',
    avg_lodging_per_night: '', avg_food_per_day: '',
  })

  // Форма новой POI
  const [poiForm, setPoiForm] = useState({
    destination_id: '', name: '', description: '',
    lat: '', lon: '', entry_cost: '0', avg_duration_min: '60',
    kid_friendly: true, category_ids: [] as number[],
  })

  useEffect(() => {
    loadDestinations()
  }, [])

  async function loadDestinations() {
    // используем categories endpoint и destinations через recommendations
    // simple: fetch через /api/destinations (если роут есть)
    try {
      const res = await fetch('/api/destinations/')
      if (res.ok) setDestinations(await res.json())
    } catch {}
    setLoading(false)
  }

  async function handleDeleteDest(id: number) {
    if (!confirm('Удалить направление?')) return
    setDeleting(id)
    try {
      await api.adminDeleteDestination(id)
      setDestinations((prev) => prev.filter((d) => d.id !== id))
      setMsg('Удалено ✓')
    } catch (e: any) {
      setMsg('Ошибка: ' + e.message)
    }
    setDeleting(null)
  }

  async function handleAddDest(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const dest = await api.adminCreateDestination({
        name: destForm.name,
        region: destForm.region || undefined,
        lat: parseFloat(destForm.lat),
        lon: parseFloat(destForm.lon),
        description: destForm.description || undefined,
        image_url: destForm.image_url || undefined,
        avg_lodging_per_night: parseInt(destForm.avg_lodging_per_night) || 0,
        avg_food_per_day: parseInt(destForm.avg_food_per_day) || 0,
      })
      setDestinations((prev) => [...prev, dest])
      setShowAddDest(false)
      setDestForm({ name: '', region: '', lat: '', lon: '', description: '', image_url: '', avg_lodging_per_night: '', avg_food_per_day: '' })
      setMsg('Направление добавлено ✓')
    } catch (e: any) {
      setMsg('Ошибка: ' + e.message)
    }
    setSaving(false)
  }

  async function handleAddPOI(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await api.adminCreatePOI({
        destination_id: parseInt(poiForm.destination_id),
        name: poiForm.name,
        description: poiForm.description || undefined,
        lat: poiForm.lat ? parseFloat(poiForm.lat) : undefined,
        lon: poiForm.lon ? parseFloat(poiForm.lon) : undefined,
        entry_cost: parseInt(poiForm.entry_cost) || 0,
        avg_duration_min: parseInt(poiForm.avg_duration_min) || 60,
        kid_friendly: poiForm.kid_friendly,
        category_ids: poiForm.category_ids,
      })
      setShowAddPOI(false)
      setPoiForm({ destination_id: '', name: '', description: '', lat: '', lon: '', entry_cost: '0', avg_duration_min: '60', kid_friendly: true, category_ids: [] })
      setMsg('Место добавлено ✓')
    } catch (e: any) {
      setMsg('Ошибка: ' + e.message)
    }
    setSaving(false)
  }

  const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative w-full max-w-2xl max-h-[90vh] glass-strong rounded-3xl border border-white/12 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/8">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center">
            <Shield size={16} className="text-amber-400" />
          </div>
          <h3 className="font-bold text-white">Панель администратора</h3>
          <button onClick={onClose} className="ml-auto w-8 h-8 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {msg && (
            <div className={`text-sm px-4 py-2.5 rounded-xl border ${msg.startsWith('Ошибка') ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
              {msg}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={() => { setShowAddDest(!showAddDest); setShowAddPOI(false) }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-sm hover:bg-indigo-600/50 transition-colors"
            >
              <Plus size={14} />
              Добавить направление
            </button>
            <button
              onClick={() => { setShowAddPOI(!showAddPOI); setShowAddDest(false) }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600/30 border border-cyan-500/30 text-cyan-300 text-sm hover:bg-cyan-600/50 transition-colors"
            >
              <Plus size={14} />
              Добавить место (POI)
            </button>
          </div>

          {/* Add Destination Form */}
          {showAddDest && (
            <form onSubmit={handleAddDest} className="glass rounded-2xl p-5 border border-indigo-500/20 space-y-3">
              <h4 className="text-sm font-semibold text-indigo-300 mb-3">Новое направление</h4>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Название *" value={destForm.name} onChange={e => setDestForm({...destForm, name: e.target.value})} required className={inputCls} />
                <input placeholder="Регион" value={destForm.region} onChange={e => setDestForm({...destForm, region: e.target.value})} className={inputCls} />
                <input placeholder="Широта * (43.317)" value={destForm.lat} onChange={e => setDestForm({...destForm, lat: e.target.value})} required className={inputCls} />
                <input placeholder="Долгота * (45.699)" value={destForm.lon} onChange={e => setDestForm({...destForm, lon: e.target.value})} required className={inputCls} />
                <input placeholder="Жильё/ночь ₽" value={destForm.avg_lodging_per_night} onChange={e => setDestForm({...destForm, avg_lodging_per_night: e.target.value})} className={inputCls} />
                <input placeholder="Еда/день ₽" value={destForm.avg_food_per_day} onChange={e => setDestForm({...destForm, avg_food_per_day: e.target.value})} className={inputCls} />
              </div>
              <input placeholder="Описание" value={destForm.description} onChange={e => setDestForm({...destForm, description: e.target.value})} className={inputCls} />
              <input placeholder="URL фото" value={destForm.image_url} onChange={e => setDestForm({...destForm, image_url: e.target.value})} className={inputCls} />
              <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm hover:bg-indigo-500 transition-colors disabled:opacity-60">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Добавить
              </button>
            </form>
          )}

          {/* Add POI Form */}
          {showAddPOI && (
            <form onSubmit={handleAddPOI} className="glass rounded-2xl p-5 border border-cyan-500/20 space-y-3">
              <h4 className="text-sm font-semibold text-cyan-300 mb-3">Новое место (POI)</h4>
              <select
                value={poiForm.destination_id}
                onChange={e => setPoiForm({...poiForm, destination_id: e.target.value})}
                required
                className={inputCls}
              >
                <option value="">Выбери направление *</option>
                {destinations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Название места *" value={poiForm.name} onChange={e => setPoiForm({...poiForm, name: e.target.value})} required className={inputCls} />
                <input placeholder="Стоимость входа ₽" value={poiForm.entry_cost} onChange={e => setPoiForm({...poiForm, entry_cost: e.target.value})} className={inputCls} />
                <input placeholder="Широта" value={poiForm.lat} onChange={e => setPoiForm({...poiForm, lat: e.target.value})} className={inputCls} />
                <input placeholder="Долгота" value={poiForm.lon} onChange={e => setPoiForm({...poiForm, lon: e.target.value})} className={inputCls} />
              </div>
              <input placeholder="Описание" value={poiForm.description} onChange={e => setPoiForm({...poiForm, description: e.target.value})} className={inputCls} />
              <div className="flex items-center gap-2">
                <input type="checkbox" id="kid" checked={poiForm.kid_friendly} onChange={e => setPoiForm({...poiForm, kid_friendly: e.target.checked})} className="accent-cyan-500" />
                <label htmlFor="kid" className="text-sm text-gray-400">Подходит для детей</label>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-2">Категории:</div>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setPoiForm(prev => ({
                        ...prev,
                        category_ids: prev.category_ids.includes(cat.id)
                          ? prev.category_ids.filter(id => id !== cat.id)
                          : [...prev.category_ids, cat.id]
                      }))}
                      className={`px-2.5 py-1 rounded-full text-xs border transition-all ${
                        poiForm.category_ids.includes(cat.id)
                          ? 'bg-cyan-600/40 border-cyan-500/50 text-cyan-200'
                          : 'bg-white/5 border-white/10 text-gray-500'
                      }`}
                    >
                      {cat.title}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 text-white text-sm hover:bg-cyan-500 transition-colors disabled:opacity-60">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Добавить место
              </button>
            </form>
          )}

          {/* Destinations list */}
          <div>
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Направления ({destinations.length})
            </h4>
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 size={20} className="animate-spin text-indigo-400" /></div>
            ) : (
              <div className="space-y-2">
                {destinations.map(dest => (
                  <div key={dest.id} className="glass rounded-xl border border-white/8">
                    <div className="flex items-center gap-3 p-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center shrink-0">
                        <MapPin size={14} className="text-indigo-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white">{dest.name}</div>
                        <div className="text-xs text-gray-500">{dest.region} · {dest.lat.toFixed(3)}, {dest.lon.toFixed(3)}</div>
                      </div>
                      <button
                        onClick={() => setExpanded(expanded === dest.id ? null : dest.id)}
                        className="text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        {expanded === dest.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                      <button
                        onClick={() => handleDeleteDest(dest.id)}
                        disabled={deleting === dest.id}
                        className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 flex items-center justify-center text-red-400 transition-all"
                      >
                        {deleting === dest.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                      </button>
                    </div>
                    {expanded === dest.id && (
                      <div className="px-4 pb-3 text-xs text-gray-500 space-y-1 border-t border-white/5 pt-2">
                        <div>Жильё: {dest.avg_lodging_per_night} ₽/ночь · Еда: {dest.avg_food_per_day} ₽/день</div>
                        {dest.description && <div className="text-gray-600">{dest.description}</div>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
