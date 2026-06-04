import { useState, useEffect } from 'react'
import { X, Heart, MapPin, Trash2, Loader2 } from 'lucide-react'
import type { Destination } from '../api/types'
import { api } from '../api/client'

interface Props {
  onClose: () => void
  onSelect: (dest: Destination) => void
}

export function FavoritesPanel({ onClose, onSelect }: Props) {
  const [favorites, setFavorites] = useState<Destination[]>([])
  const [loading, setLoading] = useState(true)
  const [removing, setRemoving] = useState<number | null>(null)

  useEffect(() => {
    api.getFavorites()
      .then(setFavorites)
      .finally(() => setLoading(false))
  }, [])

  async function handleRemove(id: number) {
    setRemoving(id)
    try {
      await api.removeFavorite(id)
      setFavorites((prev) => prev.filter((d) => d.id !== id))
    } catch {}
    setRemoving(null)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-sm h-full max-h-[90vh] glass-strong rounded-3xl border border-white/12 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <Heart size={18} className="text-pink-400 fill-pink-400" />
            <h3 className="font-bold text-white">Избранное</h3>
            {favorites.length > 0 && (
              <span className="text-xs bg-pink-500/20 text-pink-400 px-2 py-0.5 rounded-full">
                {favorites.length}
              </span>
            )}
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
            <X size={15} />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="animate-spin text-indigo-400" />
            </div>
          ) : favorites.length === 0 ? (
            <div className="text-center py-12">
              <Heart size={36} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Нет избранных мест</p>
              <p className="text-gray-600 text-xs mt-1">Нажми ❤️ на карточке поездки</p>
            </div>
          ) : (
            favorites.map((dest) => (
              <div key={dest.id} className="glass rounded-2xl p-4 flex items-center gap-3 border border-white/8 hover:border-white/15 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600/40 to-cyan-600/40 flex items-center justify-center shrink-0">
                  <MapPin size={16} className="text-indigo-400" />
                </div>
                <button className="flex-1 text-left min-w-0" onClick={() => onSelect(dest)}>
                  <div className="text-sm font-medium text-white truncate">{dest.name}</div>
                  {dest.region && <div className="text-xs text-gray-500">{dest.region}</div>}
                </button>
                <button
                  onClick={() => handleRemove(dest.id)}
                  disabled={removing === dest.id}
                  className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 flex items-center justify-center text-red-400 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                >
                  {removing === dest.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
