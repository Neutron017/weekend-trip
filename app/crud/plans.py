from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app import models, schemas


# eager-загрузка всего, что нужно для ответа Plan (направление + точки + их POI)
_PLAN_LOAD = (
    selectinload(models.TripPlan.destination),
    selectinload(models.TripPlan.stops)
    .selectinload(models.TripPlanStop.poi)
    .selectinload(models.POI.categories),
)


async def get_plan(db: AsyncSession, plan_id: int):
    result = await db.execute(
        select(models.TripPlan)
        .options(*_PLAN_LOAD)
        .where(models.TripPlan.id == plan_id)
    )
    return result.scalar_one_or_none()


async def get_plan_by_token(db: AsyncSession, share_token: str):
    result = await db.execute(
        select(models.TripPlan)
        .options(*_PLAN_LOAD)
        .where(models.TripPlan.share_token == share_token)
    )
    return result.scalar_one_or_none()


async def create_plan(db: AsyncSession, plan: schemas.PlanCreate):
    db_plan = models.TripPlan(
        title=plan.title,
        destination_id=plan.destination_id,
        origin_lat=plan.origin_lat,
        origin_lon=plan.origin_lon,
        budget_input=plan.budget_input,
        days=plan.days,
        transport=plan.transport.value,
        interests=plan.interests,
        estimated_budget=plan.estimated_budget.model_dump() if plan.estimated_budget else None,
    )
    db_plan.stops = [
        models.TripPlanStop(poi_id=s.poi_id, order=s.order, note=s.note)
        for s in plan.stops
    ]
    db.add(db_plan)
    await db.commit()
    # перечитываем уже со всеми связями для ответа
    return await get_plan(db, db_plan.id)


async def update_plan(db: AsyncSession, plan_id: int, plan_update: schemas.PlanUpdate):
    db_plan = await get_plan(db, plan_id)
    if not db_plan:
        return None

    update_data = plan_update.model_dump(exclude_unset=True)
    stops = update_data.pop('stops', None)
    for field, value in update_data.items():
        setattr(db_plan, field, value)

    if stops is not None:
        # cascade="all, delete-orphan" сам уберёт старые точки при замене списка
        db_plan.stops = [
            models.TripPlanStop(poi_id=s['poi_id'], order=s.get('order', 0), note=s.get('note'))
            for s in stops
        ]

    await db.commit()
    return await get_plan(db, plan_id)
