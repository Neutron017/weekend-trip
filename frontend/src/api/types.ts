export type Transport = 'car' | 'transit' | 'walk'
export type UserRole = 'admin' | 'user'

export interface RecommendationRequest {
  lat: number
  lon: number
  budget: number
  days: number
  transport: Transport
  radius_km: number
  interests: string[]
  family: boolean
}

export interface Category {
  id: number
  slug: string
  title: string
}

export interface POI {
  id: number
  destination_id: number
  name: string
  description: string | null
  lat: number | null
  lon: number | null
  entry_cost: number
  avg_duration_min: number
  kid_friendly: boolean
  image_url: string | null
  categories: Category[]
}

export interface Destination {
  id: number
  name: string
  region: string | null
  lat: number
  lon: number
  description: string | null
  image_url: string | null
  avg_lodging_per_night: number
  avg_food_per_day: number
}

export interface BudgetBreakdown {
  transport: number
  lodging: number
  food: number
  poi: number
  total: number
}

export interface ItineraryStop {
  poi: POI
  order: number
}

export interface TripVariant {
  destination: Destination
  distance_km: number
  budget: BudgetBreakdown
  itinerary: ItineraryStop[]
  over_budget: boolean
  score: number
}

export interface WeatherResponse {
  available: boolean
  reason?: string
  message?: string
  date?: string
  t_max?: number
  t_min?: number
  precipitation_chance?: number
}

export interface RouteResponse {
  source: string
  distance_km: number
  duration_min: number | null
}

export interface PlanStop {
  id: number
  order: number
  note: string | null
  poi: POI
}

export interface Plan {
  id: number
  share_token: string
  title: string | null
  days: number
  transport: string
  interests: string[] | null
  estimated_budget: BudgetBreakdown | null
  created_at: string
  destination: Destination
  stops: PlanStop[]
}

export interface User {
  id: number
  email: string
  username: string
  role: UserRole
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface DestinationCreate {
  name: string
  region?: string
  lat: number
  lon: number
  description?: string
  image_url?: string
  avg_lodging_per_night: number
  avg_food_per_day: number
}

export interface POICreate {
  destination_id: number
  name: string
  description?: string
  lat?: number
  lon?: number
  entry_cost: number
  avg_duration_min: number
  kid_friendly: boolean
  image_url?: string
  category_ids: number[]
}
