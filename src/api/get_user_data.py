"""
Get user-settable data from the User record

GET /api/v1/user. Returns saved data such as Patreon notes and votes.

REQUIRES: UsersRead
"""

from aws_lambda_powertools import Logger
from aws_lambda_powertools.utilities.typing import LambdaContext
import logging
import os
from typing import Any

from constants import CONSTANTS, AuthenticationRequired
from database import User
from lambda_base import LambdaBase

# Constants:
LOG = Logger(__name__) if os.getenv(CONSTANTS.ENV_VAR_NAMES.AWS_FUNC) else logging.getLogger(__name__)


class GetUserData(LambdaBase):
    """Get user-settable data from the User record"""

    AUTH_REQUIRED = AuthenticationRequired.USER

    def handler(self, event: dict[str, Any], context: LambdaContext) -> dict[str, Any]:
        """Get user-settable data from the User record"""

        assert self.user_id
        assert self.users_table

        user = User.get(self.users_table, self.user_id)
        user_dict = user.to_client_dict()

        return {"patreon_save": user_dict["patreon_save"]}


lambda_handler = GetUserData.lambda_handler()
