from pydantic import BaseModel


class DestinationCreate(BaseModel):
    name: str
    region: str | None = None
    lat: float
    lon: float
    description: str | None = None
    image_url: str | None = None
    avg_lodging_per_night: int = 0
    avg_food_per_day: int = 0


class DestinationUpdate(BaseModel):
    name: str | None = None
    region: str | None = None
    lat: float | None = None
    lon: float | None = None
    description: str | None = None
    image_url: str | None = None
    avg_lodging_per_night: int | None = None
    avg_food_per_day: int | None = None


class POICreate(BaseModel):
    destination_id: int
    name: str
    description: str | None = None
    lat: float | None = None
    lon: float | None = None
    entry_cost: int = 0
    avg_duration_min: int = 60
    kid_friendly: bool = True
    image_url: str | None = None
    category_ids: list[int] = []


class POIUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    lat: float | None = None
    lon: float | None = None
    entry_cost: int | None = None
    avg_duration_min: int | None = None
    kid_friendly: bool | None = None
    image_url: str | None = None
    category_ids: list[int] | None = None
