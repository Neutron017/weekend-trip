from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app import models
from app.services.geo import bounding_box


async def get_destinations_in_box(
        db: AsyncSession,
        lat: float,
        lon: float,
        radius_km: float,
):
    """
    Грубый префильтр по рамке прямо в SQL (использует индекс по lat/lon),
    точный haversine считает уже движок на этой выборке.
    pois и categories подгружаем сразу (selectinload), чтобы не было
    запроса на каждую точку внутри recommend().
    """
    min_lat, max_lat, min_lon, max_lon = bounding_box(lat, lon, radius_km)
    result = await db.execute(
        select(models.Destination)
        .options(selectinload(models.Destination.pois).selectinload(models.POI.categories))
        .where(models.Destination.lat.between(min_lat, max_lat))
        .where(models.Destination.lon.between(min_lon, max_lon))
    )
    return result.scalars().all()


async def get_destination(db: AsyncSession, destination_id: int):
    result = await db.execute(
        select(models.Destination)
        .options(selectinload(models.Destination.pois).selectinload(models.POI.categories))
        .where(models.Destination.id == destination_id)
    )
    return result.scalar_one_or_none()
