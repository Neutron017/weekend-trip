from contextlib import asynccontextmanager

import redis.asyncio as aioredis
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import engine, redis_client as _redis_client
import app.db as db_module
from app.models import Base
from app.routers import (
    recommendations, destinations, categories,
    plans, weather, route, auth, users, admin,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    db_module.redis_client = aioredis.from_url(
        settings.redis_url, encoding='utf-8', decode_responses=True
    )
    yield

    await db_module.redis_client.aclose()


app = FastAPI(
    title='WeekendTrip API',
    description='Сервис подбора поездок выходного дня',
    version='1.0.0',
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(',')],
    allow_methods=['*'],
    allow_headers=['*'],
    allow_credentials=True,
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(admin.router)
app.include_router(recommendations.router)
app.include_router(destinations.router)
app.include_router(categories.router)
app.include_router(plans.router)
app.include_router(weather.router)
app.include_router(route.router)


@app.get('/')
async def root():
    return {'message': 'WeekendTrip API v1.0', 'docs': '/docs'}


@app.get('/health', tags=['system'])
async def health():
    return {'status': 'ok'}
