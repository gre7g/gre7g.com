"""Base class for integration tests"""

import boto3
from contextlib import contextmanager
import json
import logging
from openapi_core import OpenAPI
from openapi_core.contrib.requests import RequestsOpenAPIRequest, RequestsOpenAPIResponse
import os
from pathlib import Path
import requests
from typing import ClassVar, Generator, Any
from unittest import TestCase, skipIf
from unittest.mock import Mock
import yaml

from constants import CONSTANTS, Validate
from lib.local.boto3_hack import HackBoto, Table
from lib.local.outputs import get_outputs_dict
from lib.local.users import CognitoUser, REG_USER_ID, ADMIN_USER_ID, ADMIN_GROUP_NAME
from lib.local.web_server import WebBrowser

# Constants:
LOG = logging.getLogger(__name__)
STACK_NAME = os.environ[CONSTANTS.ENV_VAR_NAMES.STACK_NAME]
TEMPLATE_YAML = CONSTANTS.PATHS.TEMPLATE
SKIP_LOCAL = skipIf(
    os.getenv(CONSTANTS.ENV_VAR_NAMES.STACK_NAME) == CONSTANTS.DIST.RUN_LOCALLY,
    "Local simulation doesn't support this test",
)
NO_CLOUD = skipIf(
    os.getenv(CONSTANTS.ENV_VAR_NAMES.STACK_NAME) not in [CONSTANTS.DIST.RUN_BRIEF, CONSTANTS.DIST.RUN_LOCALLY],
    "Cloud simulation doesn't support this test",
)
CLOUD_ONLY = skipIf(
    os.getenv(CONSTANTS.ENV_VAR_NAMES.STACK_NAME) in [CONSTANTS.DIST.RUN_BRIEF, CONSTANTS.DIST.RUN_LOCALLY],
    "Only cloud simulation supports this test",
)

logging.basicConfig(level=logging.INFO)
for mouthy_log in CONSTANTS.TESTING.MOUTHY_LOGS:
    logging.getLogger(mouthy_log).setLevel(logging.WARNING)
if STACK_NAME in [CONSTANTS.DIST.RUN_LOCALLY, CONSTANTS.DIST.RUN_BRIEF]:
    HackBoto(
        path=TEMPLATE_YAML, users={REG_USER_ID: [], ADMIN_USER_ID: [ADMIN_GROUP_NAME]}
    ).apply_hack()  # type: ignore


class BaseTestCase(TestCase):
    """Base class for integration tests"""

    initialized: ClassVar[bool] = False
    openapi: ClassVar[OpenAPI]
    stack_name: ClassVar[str]
    csrf_token: ClassVar[str] = ""

    # Sam outputs
    api_endpoint: ClassVar[str]
    audit_log: ClassVar[str]
    carts_table_name: ClassVar[str]
    cognito_host_name: ClassVar[str]
    orders_table_name: ClassVar[str]
    paypal_client_id: ClassVar[str]
    products_table_name: ClassVar[str]
    user_pool: ClassVar[str]
    user_pool_client: ClassVar[str]
    users_table_name: ClassVar[str]
    web_distribution: ClassVar[str]
    web_file_storage: ClassVar[str]
    website_url: ClassVar[str]

    # Database tables
    # audit_log: ClassVar[Any]
    carts_table: ClassVar[Any]
    orders_table: ClassVar[Any]
    products_table: ClassVar[Any]
    users_table: ClassVar[Any]

    # Users
    regular_user: ClassVar[CognitoUser]

    @staticmethod
    def copy_outputs_to_members(stack_name: str) -> None:
        """Fetch the AWS Sam outputs from CloudFormation"""
        for key, value in get_outputs_dict(stack_name).items():
            setattr(BaseTestCase, key, value)

    def setup_openapi(self, yaml_path: Path) -> None:
        """Open the API specification"""
        if yaml_path.exists():
            spec = yaml.safe_load(yaml_path.read_text())
            spec["servers"] = [{"url": self.api_endpoint}]
            BaseTestCase.openapi = OpenAPI.from_dict(spec)

    def request(
        self,
        method: str,
        sub_url: str,
        auth_user: CognitoUser | None = None,
        guest_user: str | None = None,
        validate: Validate = Validate.RQ_AND_RS,
        **kwargs,
    ) -> requests.Response:
        """Make a request to the API under test"""
        url = f"{self.api_endpoint}/{sub_url.lstrip('/')}"
        rq_headers = kwargs.pop("headers", {"Content-Type": "application/json"})
        if validate != Validate.CSRF_ONLY:
            rq_headers[CONSTANTS.SECURITY.CSRF_HEADER] = self.csrf_token
        if auth_user:
            rq_headers["authorization"] = f"bearer {auth_user.id_token}"
        if guest_user:
            rq_headers["x-guest-id"] = guest_user
        if STACK_NAME == CONSTANTS.DIST.RUN_BRIEF:
            content = json.dumps(kwargs.get("json", {}))
            result = boto3.resource.call_func(sub_url, method.lower(), rq_headers, content, kwargs.get("params", {}))
            rs_headers = result["headers"]
            if (result["statusCode"] == CONSTANTS.ERROR.PAGE_EXPIRED) and (validate != Validate.CSRF_ONLY):
                # The token expired or hasn't been set yet, so let's redo it with the new token
                rq_headers[CONSTANTS.SECURITY.CSRF_HEADER] = rs_headers[CONSTANTS.SECURITY.CSRF_HEADER]
                result = boto3.resource.call_func(
                    sub_url, method.lower(), rq_headers, content, kwargs.get("params", {})
                )
                rs_headers = result["headers"]

            response = Mock(status_code=result["statusCode"])
            response.json.return_value = json.loads(result.get("body", "{}"))
        else:
            request = requests.Request(method, url, headers=rq_headers, **kwargs)
            openapi_request = RequestsOpenAPIRequest(request)
            if validate in [Validate.RQ_AND_RS, Validate.RQ_ONLY]:
                self.openapi.validate_request(openapi_request)
            session = requests.Session()
            response = session.send(request.prepare())
            rs_headers = response.headers
            if (response.status_code == CONSTANTS.ERROR.PAGE_EXPIRED) and (validate != Validate.CSRF_ONLY):
                # The token expired or hasn't been set yet, so let's redo it with the new token
                rq_headers[CONSTANTS.SECURITY.CSRF_HEADER] = rs_headers[CONSTANTS.SECURITY.CSRF_HEADER]
                response = session.send(request.prepare())
                rs_headers = response.headers
            if validate in [Validate.RQ_AND_RS, Validate.RS_ONLY]:
                openapi_response = RequestsOpenAPIResponse(response)
                self.openapi.validate_response(openapi_request, openapi_response)
        BaseTestCase.csrf_token = rs_headers.get(CONSTANTS.SECURITY.CSRF_HEADER, "")
        return response

    def get(self, *args, **kwargs) -> requests.Response:
        """GET from the API"""
        return self.request("GET", *args, **kwargs)

    def put(self, *args, **kwargs) -> requests.Response:
        """PUT to the API"""
        return self.request("PUT", *args, **kwargs)

    def delete(self, *args, **kwargs) -> requests.Response:
        """DELETE from the API"""
        return self.request("DELETE", *args, **kwargs)

    def post(self, *args, **kwargs) -> requests.Response:
        """POST to the API"""
        return self.request("POST", *args, **kwargs)

    @staticmethod
    def record_in_database(table, key_exp, discards, record, result_column) -> str | None:
        """Find a record in the database"""
        response = table.query(KeyConditionExpression=key_exp)
        for item in response["Items"]:
            for discard in discards:
                item.pop(discard)
            if result_column in record:
                result = item[result_column]
            else:
                result = item.pop(result_column)
            if item == record:
                return result
        else:
            return None

    def setUp(self):
        """Test setup"""
        if not BaseTestCase.initialized:
            BaseTestCase.initialized = True

            if STACK_NAME in [CONSTANTS.DIST.RUN_LOCALLY, CONSTANTS.DIST.RUN_BRIEF]:
                if STACK_NAME == CONSTANTS.DIST.RUN_LOCALLY:
                    WebBrowser(CONSTANTS.TESTING.SERVER_PORT).launch_daemon()
                BaseTestCase.api_endpoint = f"http://localhost:{CONSTANTS.TESTING.SERVER_PORT}"
                BaseTestCase.regular_user = Mock(id_token=REG_USER_ID, user_id=REG_USER_ID)
                # BaseTestCase.admin_user = Mock(id_token=ADMIN_USER_ID, user_id=ADMIN_USER_ID)
                BaseTestCase.audit_log = "AuditLog"
                BaseTestCase.carts_table_name = "CartsTable"
                BaseTestCase.products_table_name = "ProductsTable"
                BaseTestCase.orders_table_name = "OrdersTable"
                BaseTestCase.users_table_name = "UsersTable"
            else:
                self.copy_outputs_to_members(STACK_NAME)
                # BaseTestCase.regular_user, BaseTestCase.admin_user = CognitoUser.create_users(
                BaseTestCase.regular_user = CognitoUser.create_users(self.user_pool, self.user_pool_client)

            self.setup_openapi(CONSTANTS.PATHS.API_YAML)
            dynamodb = boto3.resource("dynamodb")
            BaseTestCase.carts_table = dynamodb.Table(self.carts_table_name)
            BaseTestCase.orders_table = dynamodb.Table(self.orders_table_name)
            BaseTestCase.products_table = dynamodb.Table(self.products_table_name)
            BaseTestCase.users_table = dynamodb.Table(self.users_table_name)

    @staticmethod
    @contextmanager
    def create_records(table_and_item: list[tuple]) -> Generator[list, None, None]:
        """Create records and clean them up when we're done"""
        Table.SECRET_OVERRIDE = True  # We might not have permission, but this is test infrastructure
        for table, item in table_and_item:
            item.put(table)
        Table.SECRET_OVERRIDE = False
        try:
            yield table_and_item
        finally:
            Table.SECRET_OVERRIDE = True
            for table, item in table_and_item:
                table.delete_item(Key=item.to_key())
            Table.SECRET_OVERRIDE = False
