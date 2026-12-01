"""
Assign order_id

POST /api/v1/cart. Hands the client a fresh, time-based UUID it can use as an order identifier. Nothing is stored and no
authentication is required.

REQUIRES: none
"""

from aws_lambda_powertools import Logger
from aws_lambda_powertools.utilities.typing import LambdaContext
import logging
import os
from typing import Any
from uuid import uuid1

from constants import CONSTANTS
from lambda_base import LambdaBase

# Constants:
LOG = Logger(__name__) if os.getenv(CONSTANTS.ENV_VAR_NAMES.AWS_FUNC) else logging.getLogger(__name__)


class AssignOrderId(LambdaBase):
    """Assign order_id

    Stateless: the ID is not reserved or persisted anywhere."""

    def handler(self, event: dict[str, Any], context: LambdaContext) -> dict[str, Any]:
        """Assign order_id

        Request: no inputs.
        Response: {"order_id": "<uuid1>"}"""

        return {"order_id": str(uuid1())}


lambda_handler = AssignOrderId.lambda_handler()
