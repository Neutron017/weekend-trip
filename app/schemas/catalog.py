from pydantic import BaseModel, ConfigDict


class CategoryBase(BaseModel):
    slug: str
    title: str


class Category(CategoryBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class POIBase(BaseModel):
    name: str
    description: str | None = None
    lat: float | None = None
    lon: float | None = None
    entry_cost: int = 0
    avg_duration_min: int = 60
    kid_friendly: bool = True
    image_url: str | None = None


class POI(POIBase):
    id: int
    destination_id: int
    categories: list[Category] = []
    model_config = ConfigDict(from_attributes=True)


class DestinationBase(BaseModel):
    name: str
    region: str | None = None
    lat: float
    lon: float
    description: str | None = None
    image_url: str | None = None
    avg_lodging_per_night: int = 0
    avg_food_per_day: int = 0


class Destination(DestinationBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


# направление вместе с точками — для экрана деталей
class DestinationDetail(Destination):
    pois: list[POI] = []
