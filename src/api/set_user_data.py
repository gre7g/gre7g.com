"""
Set user-settable data in the User record

PUT /api/v1/user. Saves data such as Patreon notes and votes.

REQUIRES: UsersRW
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


class SetUserData(LambdaBase):
    """Set user-settable data in the User record"""

    AUTH_REQUIRED = AuthenticationRequired.USER

    def handler(self, event: dict[str, Any], context: LambdaContext) -> dict[str, Any]:
        """Set user-settable data in the User record"""

        assert self.user_id
        assert self.users_table

        user = User.get(self.users_table, self.user_id)
        user.patreon_save = self.body["patreon_save"]
        user.put(self.users_table)

        return {}


lambda_handler = SetUserData.lambda_handler()
