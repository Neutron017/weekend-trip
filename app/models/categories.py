from typing import TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base
from app.models.poi_category import poi_category

if TYPE_CHECKING:
    from app.models.poi import POI


class Category(Base):
    __tablename__ = 'categories'

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String, unique=True, nullable=False)  # 'nature', 'active', 'family'...
    title: Mapped[str] = mapped_column(String, nullable=False)

    pois: Mapped[list['POI']] = relationship(
        secondary=poi_category, back_populates='categories'
    )
