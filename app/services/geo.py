import math


def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Расстояние между двумя точками по поверхности Земли, км."""
    r = 6371.0  # радиус Земли, км
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlmb = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def bounding_box(lat: float, lon: float, radius_km: float) -> tuple[float, float, float, float]:
    """
    Грубая рамка (min_lat, max_lat, min_lon, max_lon) вокруг точки.
    Нужна, чтобы в SQL быстро отсеять заведомо далёкие направления
    индексом по lat/lon, а точный haversine считать уже на оставшихся.
    """
    lat_delta = radius_km / 111.0  # ~111 км в одном градусе широты
    # длина градуса долготы сжимается к полюсам -> делим на cos(lat)
    cos_lat = max(math.cos(math.radians(lat)), 0.01)
    lon_delta = radius_km / (111.0 * cos_lat)
    return lat - lat_delta, lat + lat_delta, lon - lon_delta, lon + lon_delta
