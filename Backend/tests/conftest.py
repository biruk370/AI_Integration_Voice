import pytest

from app.db import database


@pytest.fixture(autouse=True)
def reset_db_pool_between_tests():
    database.close_pool()
    yield
    database.close_pool()