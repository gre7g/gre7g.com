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
        assert result["book"] == "Nobody Left Behind"
        assert result["filenames"] == ["Nobody Left Behind - Audio Sample v2.mp3"]
        assert "nobody.jpg?" in result["image"]
        assert "Nobody%20Left%20Behind%20-%20Audio%20Sample%20v2.mp3" in result["track"]
