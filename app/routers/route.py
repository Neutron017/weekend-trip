import httpx
from fastapi import APIRouter

from app.config import settings
from app.services.geo import haversine

router = APIRouter(prefix='/route', tags=['route'])

OSRM = 'https://router.project-osrm.org/route/v1/driving'


@router.get('/')
async def get_route(from_lat: float, from_lon: float, to_lat: float, to_lon: float):
    """
    Расстояние и время в пути. Если внешний роутер недоступен —
    откатываемся на haversine (по прямой), чтобы эндпоинт не падал.
    """
    url = f'{OSRM}/{from_lon},{from_lat};{to_lon},{to_lat}'
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(url, params={'overview': 'false'})
            resp.raise_for_status()
            route = resp.json()['routes'][0]
        return {
            'source': 'osrm',
            'distance_km': round(route['distance'] / 1000, 1),
            'duration_min': round(route['duration'] / 60),
        }
    except (httpx.HTTPError, KeyError, IndexError):
        straight = haversine(from_lat, from_lon, to_lat, to_lon)
        return {
            'source': 'haversine_fallback',
            'distance_km': round(straight, 1),
            'duration_min': None,
        }
