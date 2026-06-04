from datetime import date

import httpx
from fastapi import APIRouter

from app.db import RedisClient
from app.services.cache import cache_get, cache_set

router = APIRouter(prefix='/weather', tags=['weather'])

OPEN_METEO = 'https://api.open-meteo.com/v1/forecast'
FORECAST_HORIZON_DAYS = 16


@router.get('/')
async def get_weather(lat: float, lon: float, target: date, redis: RedisClient):
    cache_key = f'weather:{lat:.3f}:{lon:.3f}:{target}'
    cached = await cache_get(redis, cache_key)
    if cached is not None:
        return cached

    days_ahead = (target - date.today()).days
    if days_ahead > FORECAST_HORIZON_DAYS:
        result = {
            'available': False,
            'reason': 'too_far',
            'message': 'Прогноз на эту дату пока недоступен (слишком далеко).',
        }
        await cache_set(redis, cache_key, result, ttl=3600)
        return result

    params = {
        'latitude': lat,
        'longitude': lon,
        'daily': 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        'start_date': target.isoformat(),
        'end_date': target.isoformat(),
        'timezone': 'auto',
    }
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            resp = await client.get(OPEN_METEO, params=params)
            resp.raise_for_status()
            data = resp.json()
    except (httpx.TimeoutException, httpx.HTTPError, Exception):
        result = {
            'available': False,
            'reason': 'network_error',
            'message': 'Прогноз погоды временно недоступен.',
        }
        await cache_set(redis, cache_key, result, ttl=60)
        return result

    daily = data.get('daily', {})
    result = {
        'available': True,
        'date': target.isoformat(),
        't_max': (daily.get('temperature_2m_max') or [None])[0],
        't_min': (daily.get('temperature_2m_min') or [None])[0],
        'precipitation_chance': (daily.get('precipitation_probability_max') or [None])[0],
    }
    await cache_set(redis, cache_key, result, ttl=1800)
    return result
