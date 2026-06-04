from .destinations import get_destinations_in_box, get_destination
from .categories import get_categories
from .plans import get_plan, get_plan_by_token, create_plan, update_plan
from .users import (
    get_user_by_email, get_user_by_id, create_user,
    get_favorites, add_favorite, remove_favorite,
)
from .admin import (
    create_destination, update_destination, delete_destination,
    create_poi, update_poi, delete_poi,
)

__all__ = [
    'get_destinations_in_box', 'get_destination',
    'get_categories',
    'get_plan', 'get_plan_by_token', 'create_plan', 'update_plan',
    'get_user_by_email', 'get_user_by_id', 'create_user',
    'get_favorites', 'add_favorite', 'remove_favorite',
    'create_destination', 'update_destination', 'delete_destination',
    'create_poi', 'update_poi', 'delete_poi',
]
