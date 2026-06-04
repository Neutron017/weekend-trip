"""
Наполнение БД демо-данными: интересы + направления выходного дня с точками.
Запуск:  python -m app.seed   (или python seed.py из корня)

Координаты/цены — примерные, для демо. Сюда же позже польётся скрапинг
(POI.source_url помечает происхождение записи).
"""
import asyncio

from sqlalchemy import select

from app.db import engine, AsyncSessionLocal
from app.models import Base, Category, Destination, POI


CATEGORIES = [
    ('nature', 'Природа'),
    ('active', 'Активный отдых'),
    ('family', 'Для семьи с детьми'),
    ('culture', 'Культура и история'),
    ('food', 'Гастрономия'),
    ('auto', 'Авто-поездка'),
]

# (name, region, lat, lon, lodging/night, food/day, [ (poi_name, cost, kid, [slugs]) ])
DESTINATIONS = [
    ('Тула', 'Тульская обл.', 54.193, 37.617, 3000, 1500, [
        ('Тульский кремль', 0, True, ['culture', 'family']),
        ('Музей оружия', 500, True, ['culture']),
        ('Музей пряника', 350, True, ['food', 'family']),
    ]),
    ('Владимир', 'Владимирская обл.', 56.129, 40.407, 2800, 1400, [
        ('Золотые ворота', 300, True, ['culture']),
        ('Успенский собор', 0, True, ['culture']),
        ('Парк Липки', 0, True, ['nature', 'family']),
    ]),
    ('Серпухов', 'Московская обл.', 54.915, 37.411, 2500, 1300, [
        ('Приокско-Террасный заповедник', 600, True, ['nature', 'family', 'active']),
        ('Высоцкий монастырь', 0, False, ['culture']),
    ]),
    ('Калуга', 'Калужская обл.', 54.513, 36.261, 2700, 1400, [
        ('Музей космонавтики', 500, True, ['culture', 'family']),
        ('Набережная Яченского водохранилища', 0, True, ['nature', 'active']),
    ]),
    ('Коломна', 'Московская обл.', 55.079, 38.778, 2600, 1300, [
        ('Коломенский кремль', 0, True, ['culture', 'family']),
        ('Музей пастилы', 400, True, ['food', 'family']),
    ]),
    ('Сергиев Посад', 'Московская обл.', 56.315, 38.136, 2900, 1400, [
        ('Троице-Сергиева лавра', 0, True, ['culture']),
        ('Музей игрушки', 300, True, ['family']),
    ]),
    ('Рязань', 'Рязанская обл.', 54.625, 39.736, 2600, 1300, [
        ('Рязанский кремль', 200, True, ['culture', 'family']),
        ('Парк на Лыбедском бульваре', 0, True, ['nature', 'active']),
    ]),
    ('Ярославль', 'Ярославская обл.', 57.626, 39.894, 3100, 1500, [
        ('Ярославская набережная', 0, True, ['nature', 'active', 'family']),
        ('Спасо-Преображенский монастырь', 250, True, ['culture']),
    ]),

    # --- Направления рядом с Грозным ---
    ('Аргун', 'Чечня', 43.284, 45.872, 1800, 900, [
        ('Городской парк культуры и отдыха', 0, True, ['nature', 'family']),
        ('Мечеть «Сердце матери»', 0, True, ['culture']),
        ('Набережная реки Аргун', 0, True, ['nature', 'active']),
    ]),
    ('Гудермес', 'Чечня', 43.352, 46.099, 1700, 900, [
        ('Парк «Семейный»', 0, True, ['family', 'nature']),
        ('Центральная мечеть Гудермеса', 0, True, ['culture']),
        ('Рынок «Беркат»', 0, True, ['food']),
    ]),
    ('Шали', 'Чечня', 43.151, 45.902, 1600, 800, [
        ('Горный источник Шалинский', 0, True, ['nature', 'active']),
        ('Мечеть «Гордость мусульман»', 0, True, ['culture']),
    ]),
    ('Ведено', 'Чечня', 42.933, 46.067, 1500, 800, [
        ('Веденское ущелье', 0, True, ['nature', 'active']),
        ('Крепость Шамиля', 0, True, ['culture', 'active']),
        ('Смотровая площадка на перевале', 0, True, ['nature', 'active']),
    ]),
    ('Итум-Кали', 'Чечня', 42.690, 45.564, 1400, 700, [
        ('Башни Пакоча (средневековые)', 0, False, ['culture', 'active']),
        ('Аргунское ущелье', 0, True, ['nature', 'active']),
        ('Водопад Хорса-Ам', 0, True, ['nature', 'active']),
    ]),
    ('Грозненское водохранилище', 'Чечня', 43.398, 45.581, 1500, 800, [
        ('Пляжная зона водохранилища', 0, True, ['nature', 'family', 'active']),
        ('Рыбалка на водохранилище', 0, True, ['active', 'nature']),
    ]),
    ('Шатой', 'Чечня', 42.891, 45.627, 1400, 700, [
        ('Чёрное озеро (Шатойский район)', 0, True, ['nature', 'active']),
        ('Средневековые башни Шатоя', 0, False, ['culture']),
        ('Ущелье реки Шаро-Аргун', 0, True, ['nature', 'active']),
    ]),
    ('Кисловодск', 'Ставропольский край', 43.906, 42.727, 3500, 1600, [
        ('Нарзанная галерея', 0, True, ['culture', 'family']),
        ('Национальный парк Кисловодский', 0, True, ['nature', 'active', 'family']),
        ('Крепость Кисловодск', 200, True, ['culture']),
        ('Замок коварства и любви', 100, True, ['nature', 'active']),
    ]),
    ('Пятигорск', 'Ставропольский край', 44.040, 43.068, 3200, 1500, [
        ('Провал — карстовое озеро', 50, True, ['nature', 'culture', 'family']),
        ('Гора Машук (канатная дорога)', 400, True, ['nature', 'active']),
        ('Бульвар Гагарина', 0, True, ['family', 'nature']),
    ]),
    ('Владикавказ', 'Северная Осетия', 43.025, 44.682, 2500, 1300, [
        ('Проспект Мира', 0, True, ['culture', 'food']),
        ('Мечеть Мухтарова', 0, True, ['culture']),
        ('Терский берег (р. Терек)', 0, True, ['nature', 'active']),
        ('Осетинская кухня — ресторан «Фарн»', 600, True, ['food']),
    ]),
    ('Дербент', 'Дагестан', 42.070, 48.297, 2200, 1100, [
        ('Нарын-Кала — цитадель ЮНЕСКО', 300, True, ['culture']),
        ('Старый город Дербента', 0, True, ['culture', 'family']),
        ('Набережная Каспийского моря', 0, True, ['nature', 'family']),
        ('Джума-мечеть (VIII в.)', 0, True, ['culture']),
    ]),
    ('Махачкала', 'Дагестан', 42.970, 47.504, 2400, 1200, [
        ('Набережная Каспийского моря', 0, True, ['nature', 'family', 'active']),
        ('Центральная джума-мечеть', 0, True, ['culture']),
        ('Рынок «Анжи-Арена» (еда)', 0, True, ['food']),
    ]),

    # --- Горы и природа рядом с Грозным ---
    ('Озеро Кезеной-Ам', 'Чечня', 42.694, 46.244, 2000, 900, [
        ('Высокогорное озеро Кезеной-Ам', 0, True, ['nature', 'active', 'family']),
        ('Рыбалка на форель', 0, True, ['active', 'nature']),
        ('Смотровая площадка над озером', 0, True, ['nature', 'active']),
        ('Турбаза «Кезеной-Ам»', 1500, True, ['active', 'family']),
    ]),
    ('Аргунское ущелье', 'Чечня', 42.780, 45.720, 1600, 800, [
        ('Башенный комплекс Вовнушки', 0, False, ['culture', 'active']),
        ('Водопад в ущелье Мешехи', 0, True, ['nature', 'active']),
        ('Средневековые склеповые захоронения', 0, False, ['culture']),
        ('Ущелье реки Аргун (обзорная)', 0, True, ['nature', 'active']),
    ]),
    ('Джейрахское ущелье', 'Ингушетия', 42.817, 44.800, 2000, 1000, [
        ('Башенный комплекс Эрзи', 0, False, ['culture', 'active']),
        ('Башни Вовнушки (вид со стороны Ингушетии)', 0, False, ['culture', 'active']),
        ('Горный курорт Армхи', 1000, True, ['active', 'nature', 'family']),
        ('Столовая гора (Мят-Лоам)', 0, False, ['nature', 'active']),
    ]),
    ('Цейское ущелье', 'Северная Осетия', 42.786, 43.953, 2500, 1200, [
        ('Цейский ледник', 0, False, ['nature', 'active']),
        ('Канатная дорога на Рейком', 600, False, ['nature', 'active']),
        ('Водопад Цейский', 0, True, ['nature', 'family']),
        ('Кармадонское ущелье', 0, False, ['nature', 'active']),
    ]),
    ('Чегемские водопады', 'Кабардино-Балкария', 43.284, 43.350, 2800, 1300, [
        ('Чегемские водопады (каньон)', 100, True, ['nature', 'family', 'active']),
        ('Голубые озёра (Нижнее)', 0, True, ['nature', 'family']),
        ('Чегемское ущелье', 0, True, ['nature', 'active']),
    ]),
    ('Эльбрус / Приэльбрусье', 'Кабардино-Балкария', 43.350, 42.450, 4000, 1800, [
        ('Канатная дорога на Эльбрус (до 3847 м)', 2000, False, ['nature', 'active']),
        ('Поляна Азау', 0, True, ['nature', 'family', 'active']),
        ('Водопад Девичьи Косы', 0, True, ['nature', 'family']),
        ('Долина Нарзанов', 0, True, ['nature', 'active']),
        ('Чегет — горнолыжная трасса', 1500, False, ['active', 'nature']),
    ]),
    ('Сулакский каньон', 'Дагестан', 43.082, 46.814, 2200, 1100, [
        ('Сулакский каньон — смотровая площадка', 0, True, ['nature', 'active', 'family']),
        ('Прогулка на катере по каньону', 800, True, ['nature', 'active', 'family']),
        ('Посёлок Дубки над каньоном', 0, True, ['nature']),
        ('Чиркейское водохранилище', 0, True, ['nature', 'active']),
    ]),
    ('Гуниб', 'Дагестан', 42.405, 46.954, 2000, 1000, [
        ('Гунибское плато', 0, True, ['nature', 'active']),
        ('Крепость Шамиля на Гунибе', 0, False, ['culture', 'active']),
        ('Карадахская теснина', 0, True, ['nature', 'active']),
        ('Салтинский водопад (подземный)', 0, True, ['nature', 'active', 'family']),
    ]),
    ('Домбай', 'Карачаево-Черкесия', 43.281, 41.624, 4500, 2000, [
        ('Домбайская поляна', 0, True, ['nature', 'active', 'family']),
        ('Канатная дорога Домбай (3200 м)', 1800, False, ['nature', 'active']),
        ('Водопады Алибек и Русская поляна', 0, True, ['nature', 'active', 'family']),
        ('Тебердинский заповедник', 300, True, ['nature', 'family']),
    ]),
    ('Архыз', 'Карачаево-Черкесия', 43.547, 41.287, 3500, 1600, [
        ('Горнолыжный курорт Архыз', 1500, True, ['active', 'nature']),
        ('Лик Христа на скале (природный)', 0, True, ['culture', 'nature']),
        ('Зелёное и Голубое озёра Архыза', 0, True, ['nature', 'active', 'family']),
        ('Аланский Свято-Троицкий монастырь', 0, True, ['culture']),
    ]),
]


async def seed(reset: bool = False):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        existing_cats = (await db.execute(select(Category))).scalars().all()

        if reset:
            # Удаляем всё и пересоздаём
            for row in (await db.execute(select(Destination))).scalars().all():
                await db.delete(row)
            for row in existing_cats:
                await db.delete(row)
            await db.commit()
            existing_cats = []
            print('Сброс выполнен.')

        # Создаём категории (если нет)
        cats: dict[str, Category] = {c.slug: c for c in existing_cats}
        for slug, title in CATEGORIES:
            if slug not in cats:
                c = Category(slug=slug, title=title)
                db.add(c)
                cats[slug] = c
        await db.flush()

        # Добавляем только отсутствующие направления (по имени)
        existing_names = {
            row.name
            for row in (await db.execute(select(Destination))).scalars().all()
        }

        added = 0
        for name, region, lat, lon, lodging, food, pois in DESTINATIONS:
            if name in existing_names:
                continue
            dest = Destination(
                name=name, region=region, lat=lat, lon=lon,
                avg_lodging_per_night=lodging, avg_food_per_day=food,
            )
            for poi_name, cost, kid, slugs in pois:
                poi = POI(
                    name=poi_name, entry_cost=cost, kid_friendly=kid,
                    categories=[cats[s] for s in slugs if s in cats],
                )
                dest.pois.append(poi)
            db.add(dest)
            added += 1

        await db.commit()
        print(f'Готово: добавлено {added} направлений (пропущено {len(existing_names)}).')


if __name__ == '__main__':
    import sys
    asyncio.run(seed(reset='--reset' in sys.argv))
