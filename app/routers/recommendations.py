import hashlib
import json

from fastapi import APIRouter

from app import crud, schemas, services
from app.db import DbSession, RedisClient
from app.services.cache import cache_get, cache_set

router = APIRouter(prefix='/recommendations', tags=['recommendations'])


@router.post('/', response_model=list[schemas.TripVariant])
async def get_recommendations(req: schemas.RecommendationRequest, db: DbSession, redis: RedisClient):
    # Ключ кеша — хеш параметров запроса
    key = 'rec:' + hashlib.md5(req.model_dump_json().encode()).hexdigest()
    cached = await cache_get(redis, key)
    if cached is not None:
        return cached

    destinations = await crud.get_destinations_in_box(
        db, lat=req.lat, lon=req.lon, radius_km=req.radius_km
    )
    result = services.recommend(req, destinations)

    # Сериализуем через Pydantic и кешируем на 10 минут
    serialized = [r.model_dump() for r in result]
    await cache_set(redis, key, serialized, ttl=600)
    return result
