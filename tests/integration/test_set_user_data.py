"""Test setting the user-settable user data"""

from http import HTTPStatus
import logging

from .base_test_classes import BaseTestCase

# Constants:
LOG = logging.getLogger(__name__)
SAVE_DATA = {
    "filter": False,
    "read": True,
    "unread": True,
    "incomplete": True,
    "liked": True,
    "loved": True,
    "no_vote": True,
    "disliked": True,
    "stories": {
        "path1": {"vote": "data1", "notes": "text1", "read": [True, False]},
        "path2": {"vote": "data2", "notes": "text2", "read": [True, False]},
    },
}


class TestSetUser(BaseTestCase):
    """Test setting the user-settable user data"""

    def test_unauthorized(self) -> None:
        """Should return 403 if the user tries to set user data and isn't logged in"""
        response = self.put(
            "/api/v1/user",
            json={"patreon_save": SAVE_DATA},
        )
        assert response.status_code == HTTPStatus.FORBIDDEN

    def test_create_new(self):
        """Should create new user data"""
        # Make sure there's no user data
        self.users_table.SECRET_OVERRIDE = True
        self.users_table.delete_item(Key={"user_id": self.regular_user.user_id})
        self.users_table.SECRET_OVERRIDE = False
        response = self.put(
            "/api/v1/user",
            json={"patreon_save": SAVE_DATA},
            auth_user=self.regular_user,
        )
        assert response.status_code == HTTPStatus.OK
        result = self.users_table.get_item(Key={"user_id": self.regular_user.user_id})
        assert result["Item"]["patreon_save"] == SAVE_DATA
        self.users_table.SECRET_OVERRIDE = True
        self.users_table.delete_item(Key={"user_id": self.regular_user.user_id})
        self.users_table.SECRET_OVERRIDE = False

    def test_happy_path(self):
        """Should set the user data"""
        # Borrow the products from the cart fixture to seed the products table; the cart itself isn't stored
        user, user_dict = self.user_with_digital_purchases()
        try:
            with self.create_records([(self.users_table, user)]):
                response = self.put(
                    "/api/v1/user",
                    json={"patreon_save": SAVE_DATA},
                    auth_user=self.regular_user,
                )
                assert response.status_code == HTTPStatus.OK
                result = self.users_table.get_item(Key={"user_id": self.regular_user.user_id})
                assert result["Item"]["patreon_save"] == SAVE_DATA
        finally:
            self.users_table.SECRET_OVERRIDE = True
            self.users_table.delete_item(Key={"user_id": self.regular_user.user_id})
            self.users_table.SECRET_OVERRIDE = False
