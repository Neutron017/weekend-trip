from fastapi import APIRouter, HTTPException, status

from app import crud, schemas
from app.db import DbSession, RedisClient
from app.services.deps import AdminUser
from app.services.cache import cache_delete_pattern

router = APIRouter(prefix='/admin', tags=['admin'])


# ---------- Destinations ----------

@router.post('/destinations', response_model=schemas.Destination, status_code=status.HTTP_201_CREATED)
async def create_destination(data: schemas.DestinationCreate, db: DbSession, _: AdminUser, redis: RedisClient):
    dest = await crud.create_destination(db, data)
    await cache_delete_pattern(redis, 'rec:*')
    await cache_delete_pattern(redis, 'dest:*')
    return dest


@router.patch('/destinations/{dest_id}', response_model=schemas.Destination)
async def update_destination(dest_id: int, data: schemas.DestinationUpdate, db: DbSession, _: AdminUser, redis: RedisClient):
    dest = await crud.update_destination(db, dest_id, data)
    if not dest:
        raise HTTPException(status_code=404, detail='Destination not found')
    await cache_delete_pattern(redis, 'rec:*')
    await cache_delete_pattern(redis, f'dest:{dest_id}')
    return dest


@router.delete('/destinations/{dest_id}', status_code=status.HTTP_204_NO_CONTENT)
async def delete_destination(dest_id: int, db: DbSession, _: AdminUser, redis: RedisClient):
    ok = await crud.delete_destination(db, dest_id)
    if not ok:
        raise HTTPException(status_code=404, detail='Destination not found')
    await cache_delete_pattern(redis, 'rec:*')
    await cache_delete_pattern(redis, f'dest:{dest_id}')


# ---------- POIs ----------

@router.post('/pois', response_model=schemas.POI, status_code=status.HTTP_201_CREATED)
async def create_poi(data: schemas.POICreate, db: DbSession, _: AdminUser, redis: RedisClient):
    poi = await crud.create_poi(db, data)
    await cache_delete_pattern(redis, 'rec:*')
    return poi


@router.patch('/pois/{poi_id}', response_model=schemas.POI)
async def update_poi(poi_id: int, data: schemas.POIUpdate, db: DbSession, _: AdminUser, redis: RedisClient):
    poi = await crud.update_poi(db, poi_id, data)
    if not poi:
        raise HTTPException(status_code=404, detail='POI not found')
    await cache_delete_pattern(redis, 'rec:*')
    return poi


@router.delete('/pois/{poi_id}', status_code=status.HTTP_204_NO_CONTENT)
async def delete_poi(poi_id: int, db: DbSession, _: AdminUser, redis: RedisClient):
    ok = await crud.delete_poi(db, poi_id)
    if not ok:
        raise HTTPException(status_code=404, detail='POI not found')
    await cache_delete_pattern(redis, 'rec:*')
