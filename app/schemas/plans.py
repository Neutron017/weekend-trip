from datetime import datetime

from pydantic import BaseModel, ConfigDict

from .catalog import Destination, POI
from .recommendations import BudgetBreakdown, Transport


class PlanStopCreate(BaseModel):
    poi_id: int
    order: int = 0
    note: str | None = None


class PlanCreate(BaseModel):
    title: str | None = None
    destination_id: int
    origin_lat: float
    origin_lon: float
    budget_input: int = 0
    days: int = 1
    transport: Transport = Transport.car
    interests: list[str] = []
    estimated_budget: BudgetBreakdown | None = None
    stops: list[PlanStopCreate] = []


class PlanUpdate(BaseModel):
    title: str | None = None
    stops: list[PlanStopCreate] | None = None


class PlanStop(BaseModel):
    id: int
    order: int
    note: str | None = None
    poi: POI
    model_config = ConfigDict(from_attributes=True)


class Plan(BaseModel):
    id: int
    share_token: str
    title: str | None = None
    days: int
    transport: str
    interests: list[str] | None = None
    estimated_budget: dict | None = None
    created_at: datetime
    destination: Destination
    stops: list[PlanStop] = []
    model_config = ConfigDict(from_attributes=True)
