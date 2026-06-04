from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.trip_plans import TripPlan
    from app.models.poi import POI


class TripPlanStop(Base):
    __tablename__ = 'trip_plan_stops'

    id: Mapped[int] = mapped_column(primary_key=True)
    trip_plan_id: Mapped[int] = mapped_column(
        ForeignKey('trip_plans.id', ondelete='CASCADE')
    )
    poi_id: Mapped[int] = mapped_column(ForeignKey('points_of_interest.id'))
    order: Mapped[int] = mapped_column(Integer, default=0)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)

    trip_plan: Mapped['TripPlan'] = relationship(back_populates='stops')
    poi: Mapped['POI'] = relationship()
