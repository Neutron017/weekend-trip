import { useState, useRef, useEffect } from 'react'
import { User, Heart, LogOut, Shield, ChevronDown } from 'lucide-react'
import type { AuthState } from '../store/auth'

interface Props {
  auth: AuthState
  onFavorites: () => void
  onAdmin: () => void
  onShowAuth: () => void
}

export function UserMenu({ auth, onFavorites, onAdmin, onShowAuth }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  if (!auth.user) {
    return (
      <button
        onClick={onShowAuth}
        className="flex items-center gap-2 px-4 py-2 rounded-xl glass border border-white/10 text-sm text-gray-300 hover:text-white hover:border-white/20 transition-all"
      >
        <User size={15} />
        <span>Войти</span>
      </button>
    )
  }

  const { user } = auth

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 px-3 py-2 rounded-xl glass border border-white/10 hover:border-white/20 transition-all"
      >
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-600 flex items-center justify-center text-xs font-bold text-white">
          {user.username[0].toUpperCase()}
        </div>
        <span className="text-sm text-gray-300 font-medium">{user.username}</span>
        {user.role === 'admin' && (
          <span className="text-xs bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-md border border-amber-500/30">
            admin
          </span>
        )}
        <ChevronDown size={13} className={`text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 glass-strong rounded-2xl border border-white/12 shadow-2xl overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-white/8">
            <div className="text-sm font-medium text-white">{user.username}</div>
            <div className="text-xs text-gray-500 truncate">{user.email}</div>
          </div>
          <div className="py-1">
            <button
              onClick={() => { onFavorites(); setOpen(false) }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Heart size={15} className="text-pink-400" />
              Избранное
            </button>
            {user.role === 'admin' && (
              <button
                onClick={() => { onAdmin(); setOpen(false) }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
              >
                <Shield size={15} className="text-amber-400" />
                Панель администратора
              </button>
            )}
          </div>
          <div className="border-t border-white/8 py-1">
            <button
              onClick={() => { auth.logout(); setOpen(false) }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors"
            >
              <LogOut size={15} />
              Выйти
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
