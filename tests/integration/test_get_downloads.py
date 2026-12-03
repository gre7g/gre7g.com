"""Test fetching a user's digital purchases"""

from http import HTTPStatus
import logging

from .base_test_classes import BaseTestCase

# Constants:
LOG = logging.getLogger(__name__)


class TestGetDownloads(BaseTestCase):
    """Test fetching an order"""

    def test_no_id(self):
        """Should reject fetching an order without logging in"""
        response = self.get("/api/v1/download")
        assert response.status_code == HTTPStatus.FORBIDDEN

    def test_user(self) -> None:
        """Should fetch a user's digital purchases"""
        user, user_dict = self.user_with_digital_purchases()

        with self.create_records([(self.users_table, user)]):
            response = self.get(
                "/api/v1/download",
                auth_user=self.regular_user,
            )
            assert response.status_code == HTTPStatus.OK
            self.compare_purchases(response.json(), user_dict)
