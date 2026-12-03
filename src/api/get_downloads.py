"""
Get list of purchased downloads

GET /api/v1/download. Returns purchased products that have downloads.

REQUIRES: UsersRead
"""

from aws_lambda_powertools import Logger
from aws_lambda_powertools.utilities.typing import LambdaContext
import logging
import os
from typing import Any

from constants import CONSTANTS, AuthenticationRequired, Filename, PresignedDict
from database import User
from lambda_base import LambdaBase

# Constants:
LOG = Logger(__name__) if os.getenv(CONSTANTS.ENV_VAR_NAMES.AWS_FUNC) else logging.getLogger(__name__)


class GetDownloads(LambdaBase):
    """Get list of purchased downloads"""

    AUTH_REQUIRED = AuthenticationRequired.USER

    def handler(self, event: dict[str, Any], context: LambdaContext) -> dict[str, Any]:
        """Get list of purchased downloads"""

        assert self.user_id
        assert self.users_table

        user = User.get(self.users_table, self.user_id)
        user_dict = user.to_client_dict()

        # Sign downloads
        for purchase in user_dict["digital_purchases"]:
            downloads: PresignedDict = {}
            downloads |= {
                key: None for key in purchase["downloads"] if not key.startswith(f"{CONSTANTS.PATHS.STREAMING}/")
            }
            self.sign_downloads(downloads)
            purchase["downloads"] = downloads

        return user_dict


lambda_handler = GetDownloads.lambda_handler()
