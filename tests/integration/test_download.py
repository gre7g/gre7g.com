"""Test fetching a download"""

from http import HTTPStatus
import logging

from .base_test_classes import BaseTestCase
from lib.local.integration_base import NO_CLOUD, CLOUD_ONLY

# Constants:
LOG = logging.getLogger(__name__)


class TestDownload(BaseTestCase):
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

    # Testing with local file list
    @NO_CLOUD
    def test_happy_path_local(self) -> None:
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

    # Testing with cloud file list
    @CLOUD_ONLY
    def test_happy_path_cloud(self) -> None:
        """Should download a full stream"""
        user, user_dict = self.user_with_digital_purchases()
        with self.create_records([(self.users_table, user)]):
            response = self.get(
                "/api/v1/download/nobody-left-behind/0",
                auth_user=self.regular_user,
            )
            assert response.status_code == HTTPStatus.OK
            result = response.json()
            assert len(result) == 4
            assert result["book"] == "item2"
            assert result["filenames"] == [
                "00 Nobody Left Behind - Opening Credits.mp3",
                "01 Nobody Left Behind - Chapter 1 v2.mp3",
                "02 Nobody Left Behind - Chapter 2 v2.mp3",
                "03 Nobody Left Behind - Chapter 3 v2.mp3",
                "04 Nobody Left Behind - Chapter 4 v2.mp3",
                "05 Nobody Left Behind - Chapter 5 v2.mp3",
                "06 Nobody Left Behind - Chapter 6.mp3",
                "07 Nobody Left Behind - Chapter 7 v2.mp3",
                "08 Nobody Left Behind - Chapter 8 v2.mp3",
                "09 Nobody Left Behind - Chapter 9.mp3",
                "10 Nobody Left Behind - Chapter 10 v2.mp3",
                "11 Nobody Left Behind - Chapter 11 v2.mp3",
                "12 Nobody Left Behind - Chapter 12 v2.mp3",
                "13 Nobody Left Behind - Chapter 13.mp3",
                "14 Nobody Left Behind - Chapter 14 v2.mp3",
                "15 Nobody Left Behind - Chapter 15 v3.mp3",
                "16 Nobody Left Behind - Chapter 16.mp3",
                "17 Nobody Left Behind - Chapter 17 v2.mp3",
                "18 Nobody Left Behind - Chapter 18.mp3",
                "19 Nobody Left Behind - Closing Credits.mp3",
            ]
            assert "nobody.jpg?" in result["image"]
            assert "00%20Nobody%20Left%20Behind%20-%20Opening%20Credits.mp3?" in result["track"]
