from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.user import User
from app.models.favorite import Favorite
from app.services.auth import hash_password


async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: int) -> User | None:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_user(db: AsyncSession, email: str, username: str, password: str) -> User:
    user = User(email=email, username=username, hashed_password=hash_password(password))
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def get_favorites(db: AsyncSession, user_id: int) -> list[Favorite]:
    result = await db.execute(
        select(Favorite)
        .options(selectinload(Favorite.destination))
        .where(Favorite.user_id == user_id)
    )
    return result.scalars().all()


async def add_favorite(db: AsyncSession, user_id: int, destination_id: int) -> Favorite | None:
    # проверяем дубликат
    existing = await db.execute(
        select(Favorite).where(
            Favorite.user_id == user_id,
            Favorite.destination_id == destination_id,
        )
    )
    if existing.scalar_one_or_none():
        return None
    fav = Favorite(user_id=user_id, destination_id=destination_id)
    db.add(fav)
    await db.commit()
    await db.refresh(fav)
    return fav


async def remove_favorite(db: AsyncSession, user_id: int, destination_id: int) -> bool:
    result = await db.execute(
        select(Favorite).where(
            Favorite.user_id == user_id,
            Favorite.destination_id == destination_id,
        )
    )
    fav = result.scalar_one_or_none()
    if not fav:
        return False
    await db.delete(fav)
    await db.commit()
    return True
