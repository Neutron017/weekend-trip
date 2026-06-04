from fastapi import APIRouter, HTTPException, status

from app import crud, schemas
from app.db import DbSession

router = APIRouter(prefix='/plans', tags=['plans'])


@router.post('/', response_model=schemas.Plan, status_code=status.HTTP_201_CREATED)
async def create_plan(plan: schemas.PlanCreate, db: DbSession):
    return await crud.create_plan(db, plan=plan)


@router.get('/{plan_id}', response_model=schemas.Plan)
async def read_plan(plan_id: int, db: DbSession):
    db_plan = await crud.get_plan(db, plan_id=plan_id)
    if db_plan is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Plan not found',
        )
    return db_plan


# публичный просмотр по ссылке-токену (шаринг)
@router.get('/share/{share_token}', response_model=schemas.Plan)
async def read_shared_plan(share_token: str, db: DbSession):
    db_plan = await crud.get_plan_by_token(db, share_token=share_token)
    if db_plan is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Plan not found',
        )
    return db_plan


@router.patch('/{plan_id}', response_model=schemas.Plan)
async def edit_plan(plan_id: int, plan_update: schemas.PlanUpdate, db: DbSession):
    db_plan = await crud.update_plan(db, plan_id=plan_id, plan_update=plan_update)
    if db_plan is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Plan not found',
        )
    return db_plan
