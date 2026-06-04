from datetime import datetime
from typing import TYPE_CHECKING
from uuid import uuid4

from sqlalchemy import ForeignKey, String, Integer, Float, JSON, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.destinations import Destination
    from app.models.trip_plan_stops import TripPlanStop


class TripPlan(Base):
    __tablename__ = 'trip_plans'

    id: Mapped[int] = mapped_column(primary_key=True)
    share_token: Mapped[str] = mapped_column(
        String, unique=True, index=True, default=lambda: uuid4().hex
    )
    title: Mapped[str | None] = mapped_column(String, nullable=True)
    destination_id: Mapped[int] = mapped_column(ForeignKey('destinations.id'))

    # снимок ввода (точка отсчёта приходит из geolocation браузера)
    origin_lat: Mapped[float] = mapped_column(Float, nullable=False)
    origin_lon: Mapped[float] = mapped_column(Float, nullable=False)
    budget_input: Mapped[int] = mapped_column(Integer, default=0)
    days: Mapped[int] = mapped_column(Integer, default=1)
    transport: Mapped[str] = mapped_column(String, default='car')
    interests: Mapped[list | None] = mapped_column(JSON, nullable=True)

    # {transport, lodging, food, poi, total} — честная смета "примерно"
    estimated_budget: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())

    destination: Mapped['Destination'] = relationship()

    stops: Mapped[list['TripPlanStop']] = relationship(
        back_populates='trip_plan',
        cascade="all, delete-orphan",
        order_by='TripPlanStop.order',
    )
