"""Test fetching the user-settable user data"""

from http import HTTPStatus
import logging

from .base_test_classes import BaseTestCase

# Constants:
LOG = logging.getLogger(__name__)


class TestGetUser(BaseTestCase):
    """Test fetching the user-settable user data"""

    def test_unauthorized(self) -> None:
        """Should return 403 if the user tries to get user data and isn't logged in"""
        response = self.get(
            "/api/v1/user",
        )
        assert response.status_code == HTTPStatus.FORBIDDEN

    def test_upgrade(self) -> None:
        """Should return an initialized record even if the user has an old version of user data"""
        self.users_table.SECRET_OVERRIDE = True
        self.users_table.put_item(Item={"user_id": self.regular_user.user_id, "digital_purchases": [], "version": 1})
        self.users_table.SECRET_OVERRIDE = False
        try:
            response = self.get(
                "/api/v1/user",
                auth_user=self.regular_user,
            )
            assert response.status_code == HTTPStatus.OK
            assert response.json() == {
                "patreon_save": {
                    "filter": False,
                    "read": True,
                    "unread": True,
                    "incomplete": True,
                    "liked": True,
                    "loved": True,
                    "no_vote": True,
                    "disliked": True,
                    "stories": {},
                },
            }
        finally:
            self.users_table.SECRET_OVERRIDE = True
            self.users_table.delete_item(Key={"user_id": self.regular_user.user_id})
            self.users_table.SECRET_OVERRIDE = False

    def test_happy_path(self):
        """Should fetch the user-settable user data"""
        # Borrow the products from the cart fixture to seed the products table; the cart itself isn't stored
        user, user_dict = self.user_with_digital_purchases()
        with self.create_records([(self.users_table, user)]):
            response = self.get(
                "/api/v1/user",
                auth_user=self.regular_user,
            )
            assert response.status_code == HTTPStatus.OK
            assert response.json() == {
                "patreon_save": {
                    "filter": False,
                    "read": True,
                    "unread": False,
                    "incomplete": True,
                    "liked": True,
                    "loved": True,
                    "no_vote": True,
                    "disliked": True,
                    "stories": {},
                }
            }
