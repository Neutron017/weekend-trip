from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import models


async def get_categories(db: AsyncSession):
    result = await db.execute(select(models.Category))
    return result.scalars().all()
