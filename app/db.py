from typing import Annotated
from collections.abc import AsyncGenerator

import redis.asyncio as aioredis
from fastapi import Depends
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.config import settings

engine = create_async_engine(settings.database_url, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)

# Redis client (singleton, инициализируется в lifespan)
redis_client: aioredis.Redis | None = None


async def get_redis() -> aioredis.Redis:
    return redis_client  # type: ignore[return-value]


RedisClient = Annotated[aioredis.Redis, Depends(get_redis)]


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session


DbSession = Annotated[AsyncSession, Depends(get_db)]
