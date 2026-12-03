"""Test fetching a download"""

from http import HTTPStatus
import logging

from .base_test_classes import BaseTestCase

# Constants:
LOG = logging.getLogger(__name__)


class TestGetDownload(BaseTestCase):
    """Test fetching an order"""

    def test_sample(self) -> None:
        """Should download a sample stream"""
        response = self.get(
            "/api/v1/download/nobody-left-behind-sample/0",
        )
        assert response.status_code == HTTPStatus.OK
        result = response.json()

        assert len(result) == 4
        assert result["book"] is None
        assert result["filenames"] == ["Nobody Left Behind - Audio Sample v2.mp3"]
        assert "nobody.jpg?" in result["image"]
        assert "Nobody%20Left%20Behind%20-%20Audio%20Sample%20v2.mp3" in result["track"]

    def test_unauthorized(self) -> None:
        """Should return 403 if the user tries to download a non-sample book and isn't logged in"""
        response = self.get(
            "/api/v1/download/nobody-left-behind/0",
        )
        assert response.status_code == HTTPStatus.FORBIDDEN

    def test_forbidden(self) -> None:
        """Should return 403 if the user requests a book they haven't purchased"""
        response = self.get(
            "/api/v1/download/nobody-left-behind/0",
            auth_user=self.regular_user,
        )
        assert response.status_code == HTTPStatus.FORBIDDEN

    def test_happy_path(self) -> None:
        """Should download a full stream"""
        user, user_dict = self.user_with_digital_purchases()
        with self.create_records([(self.users_table, user)]):
            response = self.get(
                "/api/v1/download/nobody-left-behind/0",
                auth_user=self.regular_user,
            )
            assert response.status_code == HTTPStatus.OK
            assert response.json() == {
                "book": "item2",
                "filenames": ["01 one.mp3", "02 two.mp3", "03 three.mp3"],
                "image": "/downloads//streaming/nobody-left-behind/nobody.jpg?auth_id=1234567890",
                "track": "/downloads//streaming/nobody-left-behind/01%20one.mp3?auth_id=1234567890",
            }
