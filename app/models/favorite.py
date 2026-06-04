from sqlalchemy import Integer, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Favorite(Base):
    __tablename__ = 'favorites'
    __table_args__ = (
        UniqueConstraint('user_id', 'destination_id', name='uq_user_destination'),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), nullable=False)
    destination_id: Mapped[int] = mapped_column(ForeignKey('destinations.id'), nullable=False)

    user: Mapped['User'] = relationship(back_populates='favorites')  # type: ignore[name-defined]
    destination: Mapped['Destination'] = relationship()  # type: ignore[name-defined]
