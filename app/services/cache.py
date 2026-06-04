"""
Redis-кеш-хелперы.
Использование:
    cached = await cache_get(redis, key)
    if cached is None:
        result = await expensive_call()
        await cache_set(redis, key, result, ttl=300)
"""
import json
from typing import Any

import redis.asyncio as aioredis


async def cache_get(redis: aioredis.Redis, key: str) -> Any | None:
    try:
        raw = await redis.get(key)
        if raw is None:
            return None
        return json.loads(raw)
    except Exception:
        return None


async def cache_set(
    redis: aioredis.Redis,
    key: str,
    value: Any,
    ttl: int = 300,
) -> None:
    try:
        await redis.setex(key, ttl, json.dumps(value, default=str))
    except Exception:
        pass  # кеш не обязателен — не ломаем запрос


async def cache_delete(redis: aioredis.Redis, key: str) -> None:
    try:
        await redis.delete(key)
    except Exception:
        pass


async def cache_delete_pattern(redis: aioredis.Redis, pattern: str) -> None:
    """Удалить все ключи по паттерну (напр. 'dest:*')."""
    try:
        keys = await redis.keys(pattern)
        if keys:
            await redis.delete(*keys)
    except Exception:
        pass
