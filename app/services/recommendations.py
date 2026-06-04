from app import models, schemas
from app.schemas.recommendations import Transport
from app.services.geo import haversine


# Примерная стоимость дороги, ₽ за км в одну сторону.
# Намеренно грубо — в выдаче помечаем смету как "примерно".
TRANSPORT_COST_PER_KM = {
    Transport.car: 12,      # бензин + амортизация на легковую
    Transport.transit: 6,   # автобус/электричка
    Transport.walk: 0,
}

# Сколько точек в день реально успеть осмотреть (для размера маршрута).
POI_PER_DAY = 3


def estimate_transport(distance_km: float, transport: Transport) -> int:
    rate = TRANSPORT_COST_PER_KM.get(transport, TRANSPORT_COST_PER_KM[Transport.car])
    return int(distance_km * 2 * rate)  # туда и обратно


def pick_pois(
        dest: models.Destination,
        interests: list[str],
        days: int,
        family: bool,
) -> list[models.POI]:
    """Отбираем точки под интересы и сегмент, режем по числу дней."""
    pois = list(dest.pois)
    if family:
        pois = [p for p in pois if p.kid_friendly]

    wanted = set(interests)

    def poi_score(poi: models.POI) -> int:
        poi_slugs = {c.slug for c in poi.categories}
        return len(wanted & poi_slugs)  # сколько интересов закрывает точка

    # сначала самые релевантные; при равенстве — дешевле вход
    pois.sort(key=lambda p: (poi_score(p), -p.entry_cost), reverse=True)
    return pois[: days * POI_PER_DAY]


def build_variant(
        dest: models.Destination,
        req: schemas.RecommendationRequest,
        distance_km: float,
) -> schemas.TripVariant:
    nights = max(req.days - 1, 0)

    transport_cost = estimate_transport(distance_km, req.transport)
    lodging = nights * dest.avg_lodging_per_night
    food = req.days * dest.avg_food_per_day

    chosen = pick_pois(dest, req.interests, req.days, req.family)
    poi_cost = sum(p.entry_cost for p in chosen)
    total = transport_cost + lodging + food + poi_cost

    budget = schemas.BudgetBreakdown(
        transport=transport_cost,
        lodging=lodging,
        food=food,
        poi=poi_cost,
        total=total,
    )

    # скоринг релевантности: насколько закрыты интересы пользователя
    dest_slugs = {c.slug for p in dest.pois for c in p.categories}
    wanted = set(req.interests)
    interest_score = len(wanted & dest_slugs) / len(wanted) if wanted else 0.5
    budget_fit = 1.0 if total <= req.budget else req.budget / total
    score = round(0.6 * interest_score + 0.4 * budget_fit, 3)

    itinerary = [
        schemas.ItineraryStop(poi=schemas.POI.model_validate(p), order=i)
        for i, p in enumerate(chosen)
    ]

    return schemas.TripVariant(
        destination=schemas.Destination.model_validate(dest),
        distance_km=round(distance_km),
        budget=budget,
        itinerary=itinerary,
        over_budget=total > req.budget,   # честно, без подгонки
        score=score,
    )


def recommend(
        req: schemas.RecommendationRequest,
        destinations: list[models.Destination],
        limit: int = 5,
) -> list[schemas.TripVariant]:
    """
    Чистое ядро: на вход — запрос и уже отфильтрованные по рамке направления
    (с подгруженными pois/categories), на выход — топ 3–5 вариантов.
    Никакой записи в БД и внешних API: работает всегда -> "законченность".
    """
    variants: list[schemas.TripVariant] = []
    for dest in destinations:
        distance = haversine(req.lat, req.lon, dest.lat, dest.lon)
        if distance > req.radius_km:
            continue
        variants.append(build_variant(dest, req, distance))

    variants.sort(key=lambda v: v.score, reverse=True)
    return variants[:limit]
