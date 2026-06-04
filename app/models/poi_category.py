from sqlalchemy import Table, Column, ForeignKey

from app.models.base import Base


# Связь POI<->Category без собственных полей -> обычная writable-ассоциация.
# Если позже захочешь хранить вес релевантности (например, насколько точка
# соответствует категории) — заведи модель POICategory с этим полем.
poi_category = Table(
    'poi_category',
    Base.metadata,
    Column('poi_id', ForeignKey('points_of_interest.id', ondelete='CASCADE'), primary_key=True),
    Column('category_id', ForeignKey('categories.id', ondelete='CASCADE'), primary_key=True),
)
