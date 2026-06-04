from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, Integer, Float, Text, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base
from app.models.poi_category import poi_category

if TYPE_CHECKING:
    from app.models.destinations import Destination
    from app.models.categories import Category


class POI(Base):
    __tablename__ = 'points_of_interest'

    id: Mapped[int] = mapped_column(primary_key=True)
    destination_id: Mapped[int] = mapped_column(ForeignKey('destinations.id'))
    name: Mapped[str] = mapped_column(String, nullable=False)
    lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    lon: Mapped[float | None] = mapped_column(Float, nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    entry_cost: Mapped[int] = mapped_column(Integer, default=0)
    avg_duration_min: Mapped[int] = mapped_column(Integer, default=60)
    kid_friendly: Mapped[bool] = mapped_column(Boolean, default=True)
    image_url: Mapped[str | None] = mapped_column(String, nullable=True)
    source_url: Mapped[str | None] = mapped_column(String, nullable=True)  # провенанс для скрапинга

    destination: Mapped['Destination'] = relationship(back_populates='pois')

    categories: Mapped[list['Category']] = relationship(
        secondary=poi_category, back_populates='pois'
    )
