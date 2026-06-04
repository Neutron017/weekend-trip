from fastapi import APIRouter, HTTPException, status

from app import crud, schemas
from app.db import DbSession
from app.services.deps import CurrentUser

router = APIRouter(prefix='/users', tags=['users'])


@router.get('/me', response_model=schemas.UserOut)
async def get_me(current_user: CurrentUser):
    return current_user


@router.get('/me/favorites', response_model=list[schemas.Destination])
async def get_favorites(current_user: CurrentUser, db: DbSession):
    favs = await crud.get_favorites(db, current_user.id)
    return [f.destination for f in favs]


@router.post('/me/favorites/{destination_id}', status_code=status.HTTP_201_CREATED)
async def add_favorite(destination_id: int, current_user: CurrentUser, db: DbSession):
    fav = await crud.add_favorite(db, current_user.id, destination_id)
    if fav is None:
        raise HTTPException(status_code=409, detail='Already in favorites')
    return {'ok': True}


@router.delete('/me/favorites/{destination_id}', status_code=status.HTTP_204_NO_CONTENT)
async def remove_favorite(destination_id: int, current_user: CurrentUser, db: DbSession):
    removed = await crud.remove_favorite(db, current_user.id, destination_id)
    if not removed:
        raise HTTPException(status_code=404, detail='Not in favorites')
