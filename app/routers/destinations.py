from fastapi import APIRouter, HTTPException, status

from app import crud, schemas
from app.db import DbSession

router = APIRouter(prefix='/destinations', tags=['destinations'])


@router.get('/{destination_id}', response_model=schemas.DestinationDetail)
async def read_destination(destination_id: int, db: DbSession):
    dest = await crud.get_destination(db, destination_id=destination_id)
    if dest is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Destination not found',
        )
    return dest
