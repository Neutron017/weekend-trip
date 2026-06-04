# WeekendTrip 🧭

> ИИ-планировщик поездок выходного дня — подбирает маршруты под бюджет, погоду и транспорт.

---

## Стек

| Слой | Технологии |
|------|-----------|
| Backend | FastAPI · SQLAlchemy 2.0 (async) · PostgreSQL · Redis |
| Auth | JWT (python-jose) · bcrypt |
| Frontend | React · TypeScript · Vite · Tailwind CSS v4 · Leaflet |
| Инфра | Docker · docker-compose · Nginx |

---

## Быстрый старт (Docker) 🐳

```bash
# 1. Клонируй репо и перейди в папку
git clone ...
cd weekend_test

# 2. Создай .env
cp .env.example .env
# Отредактируй при необходимости (JWT_SECRET и т.д.)

# 3. Подними все сервисы
docker compose up --build

# 4. Залей демо-данные (в отдельном терминале)
docker compose exec backend python -m app.seed
```

- **Фронтенд:** http://localhost:80
- **API Docs (Swagger):** http://localhost:8000/docs
- **Redoc:** http://localhost:8000/redoc

---

## Локальный запуск (без Docker)

### Требования

- Python ≥ 3.13
- [Poetry](https://python-poetry.org/docs/#installation)
- PostgreSQL
- Redis

### Бэкенд

```bash
# 1. Установи зависимости
poetry install

# 2. Настрой окружение
cp .env.example .env
# Заполни DATABASE_URL, REDIS_URL, JWT_SECRET

# 3. Создай таблицы и залей данные
poetry run python -m app.seed

# 4. Запусти сервер
poetry run uvicorn app.main:app --reload
```

API будет доступен по адресу: http://localhost:8000

### Добавить новые зависимости

```bash
poetry add <package>
poetry add --group dev <package>   # dev-зависимость
```

### Фронтенд

```bash
cd frontend
npm install
npm run dev
```

Фронтенд запустится по адресу: http://127.0.0.1:5173 (или следующий свободный порт).

---

## База данных

```bash
# Первичное заполнение
poetry run python -m app.seed

# Сброс и пересоздание (если нужно обновить данные)
poetry run python -m app.seed --reset
```

### Alembic (для продакшн-миграций)

```bash
poetry run alembic revision --autogenerate -m "init"
poetry run alembic upgrade head
```

---

## Роли пользователей

| Роль | Возможности |
|------|------------|
| `user` | Поиск маршрутов, сохранение избранного, шаринг планов |
| `admin` | Всё выше + добавление/удаление направлений и мест (POI) через панель |

Первый зарегистрированный пользователь получает роль `user`. Для создания администратора обновите запись в БД:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## API Endpoints

| Метод | Путь | Доступ | Назначение |
|-------|------|--------|-----------|
| POST | `/auth/register` | Публичный | Регистрация |
| POST | `/auth/login` | Публичный | Вход |
| POST | `/auth/refresh` | Публичный | Обновить токен |
| GET | `/users/me` | Авторизован | Профиль |
| GET | `/users/me/favorites` | Авторизован | Избранные места |
| POST | `/users/me/favorites/{id}` | Авторизован | Добавить в избранное |
| DELETE | `/users/me/favorites/{id}` | Авторизован | Убрать из избранного |
| POST | `/recommendations/` | Публичный | ★ Подбор 3–5 поездок |
| GET | `/categories/` | Публичный | Список интересов |
| GET | `/destinations/{id}` | Публичный | Направление + точки |
| POST | `/plans/` | Публичный | Сохранить план |
| GET | `/plans/{id}` | Публичный | План по ID |
| GET | `/plans/share/{token}` | Публичный | Публичная ссылка |
| PATCH | `/plans/{id}` | Публичный | Обновить план |
| GET | `/weather/` | Публичный | Прогноз (Open-Meteo) |
| GET | `/route/` | Публичный | Маршрут (OSRM) |
| POST | `/admin/destinations` | Admin | Добавить направление |
| PATCH | `/admin/destinations/{id}` | Admin | Обновить направление |
| DELETE | `/admin/destinations/{id}` | Admin | Удалить направление |
| POST | `/admin/pois` | Admin | Добавить место (POI) |
| PATCH | `/admin/pois/{id}` | Admin | Обновить POI |
| DELETE | `/admin/pois/{id}` | Admin | Удалить POI |

---

## Пример запроса подбора

```json
POST /recommendations/
{
  "lat": 43.317,
  "lon": 45.699,
  "budget": 8000,
  "days": 2,
  "transport": "car",
  "radius_km": 300,
  "interests": ["nature", "culture"],
  "family": false
}
```

---

## Архитектура

```
app/
├── routers/      HTTP-слой: валидация, статус-коды, зависимости
├── crud/         Запросы к БД
├── services/     Бизнес-логика (recommend, auth, cache)
├── models/       SQLAlchemy 2.0 (User, Destination, POI, Favorite, TripPlan…)
├── schemas/      Pydantic v2 — контракт API
├── config.py     Настройки из .env
├── db.py         Engine + Redis client
└── main.py       FastAPI app + lifespan

frontend/
├── src/
│   ├── api/          HTTP-клиент + типы
│   ├── components/   SearchForm, TripCard, TripDetail, AuthModal…
│   └── store/        useAuthState (JWT в localStorage)
├── Dockerfile        Multi-stage: node build → nginx
└── nginx.conf        SPA routing + proxy на /api/
```

---

## Переменные окружения

| Переменная | Обязательная | Описание |
|-----------|:---:|---------|
| `DATABASE_URL` | ✅ | `postgresql+asyncpg://user:pass@host:5432/db` |
| `REDIS_URL` | — | `redis://localhost:6379` (по умолчанию) |
| `JWT_SECRET` | — | Секрет для подписи токенов (сменить в проде!) |
| `JWT_ALGORITHM` | — | `HS256` (по умолчанию) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | — | `60` (по умолчанию) |
| `REFRESH_TOKEN_EXPIRE_DAYS` | — | `30` (по умолчанию) |
| `CORS_ORIGINS` | — | Список origins через запятую (в проде укажи свой домен) |

---

## Healthcheck

```
GET /health  →  {"status": "ok"}
```

Используется в `docker-compose.yml` — фронтенд стартует только после того, как бэкенд ответит healthy.

---

## Contributing

1. Форкни репозиторий
2. Создай ветку: `git checkout -b feature/my-feature`
3. Сделай изменения и закоммить: `git commit -m "feat: add my feature"`
4. Отправь PR

---

## Лицензия

MIT
