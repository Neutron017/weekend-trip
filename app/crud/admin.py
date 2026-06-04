from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import Destination, POI, Category
from app.schemas.admin import DestinationCreate, DestinationUpdate, POICreate, POIUpdate


async def create_destination(db: AsyncSession, data: DestinationCreate) -> Destination:
    dest = Destination(**data.model_dump())
    db.add(dest)
    await db.commit()
    await db.refresh(dest)
    return dest


async def update_destination(
    db: AsyncSession, dest_id: int, data: DestinationUpdate
) -> Destination | None:
    result = await db.execute(select(Destination).where(Destination.id == dest_id))
    dest = result.scalar_one_or_none()
    if not dest:
        return None
    for field, val in data.model_dump(exclude_none=True).items():
        setattr(dest, field, val)
    await db.commit()
    await db.refresh(dest)
    return dest


async def delete_destination(db: AsyncSession, dest_id: int) -> bool:
    result = await db.execute(select(Destination).where(Destination.id == dest_id))
    dest = result.scalar_one_or_none()
    if not dest:
        return False
    await db.delete(dest)
    await db.commit()
    return True


async def create_poi(db: AsyncSession, data: POICreate) -> POI:
    cat_ids = data.category_ids
    poi_data = data.model_dump(exclude={'category_ids'})
    poi = POI(**poi_data)
    if cat_ids:
        cats = (await db.execute(select(Category).where(Category.id.in_(cat_ids)))).scalars().all()
        poi.categories = list(cats)
    db.add(poi)
    await db.commit()
    await db.refresh(poi)
    return poi


async def update_poi(db: AsyncSession, poi_id: int, data: POIUpdate) -> POI | None:
    result = await db.execute(
        select(POI).options(selectinload(POI.categories)).where(POI.id == poi_id)
    )
    poi = result.scalar_one_or_none()
    if not poi:
        return None
    update_data = data.model_dump(exclude_none=True, exclude={'category_ids'})
    for field, val in update_data.items():
        setattr(poi, field, val)
    if data.category_ids is not None:
        cats = (await db.execute(select(Category).where(Category.id.in_(data.category_ids)))).scalars().all()
        poi.categories = list(cats)
    await db.commit()
    await db.refresh(poi)
    return poi


async def delete_poi(db: AsyncSession, poi_id: int) -> bool:
    result = await db.execute(select(POI).where(POI.id == poi_id))
    poi = result.scalar_one_or_none()
    if not poi:
        return False
    await db.delete(poi)
    await db.commit()
    return True
