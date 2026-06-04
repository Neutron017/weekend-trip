from typing import TYPE_CHECKING

from sqlalchemy import String, Integer, Float, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.poi import POI


class Destination(Base):
    __tablename__ = 'destinations'

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    region: Mapped[str | None] = mapped_column(String, nullable=True)
    lat: Mapped[float] = mapped_column(Float, nullable=False)
    lon: Mapped[float] = mapped_column(Float, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_url: Mapped[str | None] = mapped_column(String, nullable=True)

    # для честной оценки бюджета (показываем "примерно")
    avg_lodging_per_night: Mapped[int] = mapped_column(Integer, default=0)
    avg_food_per_day: Mapped[int] = mapped_column(Integer, default=0)

    pois: Mapped[list['POI']] = relationship(
        back_populates='destination', cascade="all, delete-orphan"
    )
