from fastapi import APIRouter, HTTPException, status
from jose import JWTError

from app import crud, schemas
from app.db import DbSession
from app.services.auth import verify_password, create_access_token, create_refresh_token, decode_token

router = APIRouter(prefix='/auth', tags=['auth'])


@router.post('/register', response_model=schemas.TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(req: schemas.RegisterRequest, db: DbSession):
    if await crud.get_user_by_email(db, req.email):
        raise HTTPException(status_code=409, detail='Email already registered')
    user = await crud.create_user(db, req.email, req.username, req.password)
    return schemas.TokenResponse(
        access_token=create_access_token(user.id, user.role),
        refresh_token=create_refresh_token(user.id),
    )


@router.post('/login', response_model=schemas.TokenResponse)
async def login(req: schemas.LoginRequest, db: DbSession):
    user = await crud.get_user_by_email(db, req.email)
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail='Invalid credentials')
    if not user.is_active:
        raise HTTPException(status_code=403, detail='Account disabled')
    return schemas.TokenResponse(
        access_token=create_access_token(user.id, user.role),
        refresh_token=create_refresh_token(user.id),
    )


@router.post('/refresh', response_model=schemas.TokenResponse)
async def refresh(req: schemas.RefreshRequest, db: DbSession):
    try:
        payload = decode_token(req.refresh_token)
        if payload.get('type') != 'refresh':
            raise ValueError
        user_id = int(payload['sub'])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail='Invalid refresh token')
    user = await crud.get_user_by_id(db, user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail='User not found')
    return schemas.TokenResponse(
        access_token=create_access_token(user.id, user.role),
        refresh_token=create_refresh_token(user.id),
    )


@router.get('/me', response_model=schemas.UserOut)
async def me(db: DbSession):
    # реальная логика в deps.py — этот роут просто для документации
    # фактически вызывается через зависимость CurrentUser
    raise HTTPException(status_code=401, detail='Not authenticated')
