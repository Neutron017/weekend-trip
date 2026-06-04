from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str
    redis_url: str = 'redis://localhost:6379'

    jwt_secret: str = 'change-me-in-production-use-openssl-rand-hex-32'
    jwt_algorithm: str = 'HS256'
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 30

    # CORS — разделённые запятой origins, напр. "http://localhost:5173,https://myapp.com"
    # Если не задано — разрешает только localhost в dev-режиме
    cors_origins: str = 'http://localhost:5173,http://localhost:80,http://localhost'

    weather_api_key: str | None = None
    maps_api_key: str | None = None

    model_config = SettingsConfigDict(env_file='.env')


settings = Settings()
