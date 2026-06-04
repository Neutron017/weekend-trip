import type {
  RecommendationRequest, TripVariant, Category,
  WeatherResponse, RouteResponse, Plan, User,
  TokenResponse, Destination, POI,
  DestinationCreate, POICreate,
} from './types'

const BASE = '/api'

function getToken(): string | null {
  return localStorage.getItem('access_token')
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> || {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...init, headers })

  if (res.status === 204) return undefined as unknown as T

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export const api = {
  // Auth
  register(email: string, username: string, password: string): Promise<TokenResponse> {
    return req('/auth/register', { method: 'POST', body: JSON.stringify({ email, username, password }) })
  },
  login(email: string, password: string): Promise<TokenResponse> {
    return req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
  },
  getMe(): Promise<User> {
    return req('/users/me')
  },

  // Favorites
  getFavorites(): Promise<Destination[]> {
    return req('/users/me/favorites')
  },
  addFavorite(destinationId: number): Promise<void> {
    return req(`/users/me/favorites/${destinationId}`, { method: 'POST', body: '{}' })
  },
  removeFavorite(destinationId: number): Promise<void> {
    return req(`/users/me/favorites/${destinationId}`, { method: 'DELETE' })
  },

  // Catalog
  getCategories(): Promise<Category[]> {
    return req('/categories/')
  },
  getRecommendations(r: RecommendationRequest): Promise<TripVariant[]> {
    return req('/recommendations/', { method: 'POST', body: JSON.stringify(r) })
  },

  // Weather & Route
  getWeather(lat: number, lon: number, target: string): Promise<WeatherResponse> {
    return req(`/weather/?lat=${lat}&lon=${lon}&target=${target}`)
  },
  getRoute(fLat: number, fLon: number, tLat: number, tLon: number): Promise<RouteResponse> {
    return req(`/route/?from_lat=${fLat}&from_lon=${fLon}&to_lat=${tLat}&to_lon=${tLon}`)
  },

  // Plans
  savePlan(plan: {
    title?: string; destination_id: number; origin_lat: number; origin_lon: number
    budget_input: number; days: number; transport: string; interests: string[]
    estimated_budget: object; stops: { poi_id: number; order: number }[]
  }): Promise<Plan> {
    return req('/plans/', { method: 'POST', body: JSON.stringify(plan) })
  },
  getSharedPlan(token: string): Promise<Plan> {
    return req(`/plans/share/${token}`)
  },

  // Admin
  adminCreateDestination(data: DestinationCreate): Promise<Destination> {
    return req('/admin/destinations', { method: 'POST', body: JSON.stringify(data) })
  },
  adminUpdateDestination(id: number, data: Partial<DestinationCreate>): Promise<Destination> {
    return req(`/admin/destinations/${id}`, { method: 'PATCH', body: JSON.stringify(data) })
  },
  adminDeleteDestination(id: number): Promise<void> {
    return req(`/admin/destinations/${id}`, { method: 'DELETE' })
  },
  adminCreatePOI(data: POICreate): Promise<POI> {
    return req('/admin/pois', { method: 'POST', body: JSON.stringify(data) })
  },
  adminDeletePOI(id: number): Promise<void> {
    return req(`/admin/pois/${id}`, { method: 'DELETE' })
  },
}
