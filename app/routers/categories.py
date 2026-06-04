from fastapi import APIRouter

from app import crud, schemas
from app.db import DbSession

router = APIRouter(prefix='/categories', tags=['categories'])


@router.get('/', response_model=list[schemas.Category])
async def read_categories(db: DbSession):
    return await crud.get_categories(db)
