from enum import Enum

from pydantic import BaseModel, ConfigDict, Field

from .catalog import Destination, POI


class Transport(str, Enum):
    car = 'car'
    transit = 'transit'   # общественный транспорт
    walk = 'walk'


# --- вход: ровно то, что собирает форма из кейса ---
# точка отсчёта (lat/lon) приходит из geolocation браузера
class RecommendationRequest(BaseModel):
    lat: float
    lon: float
    budget: int = Field(gt=0, description='бюджет на поездку, ₽')
    days: int = Field(default=1, ge=1, le=3, description='1–3 дня (weekend trip)')
    transport: Transport = Transport.car
    radius_km: int = Field(default=200, gt=0, le=1000)
    interests: list[str] = Field(default_factory=list, description='slug категорий')
    family: bool = False   # сегмент "семьи с детьми" -> фильтр kid_friendly


# --- выход: честная смета "примерно" ---
class BudgetBreakdown(BaseModel):
    transport: int
    lodging: int
    food: int
    poi: int
    total: int


class ItineraryStop(BaseModel):
    poi: POI
    order: int


class TripVariant(BaseModel):
    destination: Destination
    distance_km: int
    budget: BudgetBreakdown
    itinerary: list[ItineraryStop] = []
    over_budget: bool          # честный флаг вместо подгонки цифры
    score: float               # релевантность подбора (для сортировки/отладки)
    model_config = ConfigDict(from_attributes=True)
