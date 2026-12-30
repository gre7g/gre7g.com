"""A "hack" that replaces boto3 with a mock library for local testing"""

import boto3
from botocore.exceptions import ClientError
from dataclasses import dataclass, field
from decimal import Decimal
from http import HTTPStatus
import jwt
import logging
import os
from typing import ClassVar, Any
from unittest.mock import Mock
from urllib.parse import urlencode

from constants import CONSTANTS, UserId, GroupId
from lib.local.template import Template, ResourceName, Function

# Constants:
LOG = logging.getLogger(__name__)
DELAY_SERVER_START = 0.2
ENV_VAR_CONSTS = {
    "AUDIT_LOG_STORAGE": "AUDIT_LOG",
    "CSRF_SECRET_KEY": "sooper sekret key for local testing only",
    "PAYPAL_SANDBOX": "True",
    "PAYPAL_CLIENT_ID": os.getenv(CONSTANTS.ENV_VAR_NAMES.SANDBOX_PAYPAL_CLIENT_ID, "unittest client ID"),
    "PAYPAL_CLIENT_SECRET": os.getenv(CONSTANTS.ENV_VAR_NAMES.SANDBOX_PAYPAL_CLIENT_SECRET, "unittest client secret"),
    "GMAIL_APP_PASSWORD": "sooper sekcret gmail password for local testing only",
    "GMAIL_SERVER": "://localhost",
}


def hack_jwt_decode(token, key, algorithms, issuer, options) -> dict[str, str] | None:
    """Bypasses JWT verification and decoding"""
    return {"sub": token} if "-" in token else None


class ConditionFailed(Exception):
    pass


@dataclass
class Table:
    """A mocked out DynamoDB table"""

    keys: list[str] = field(default_factory=list)
    records: dict = field(default_factory=dict)
    policy: str = ""
    meta: Mock = field(default_factory=Mock)

    SECRET_OVERRIDE: ClassVar[bool] = False

    def __post_init__(self):
        self.meta.client.exceptions.ConditionalCheckFailedException = ConditionFailed

    def _key(self, key_dict: dict) -> tuple:
        """Represent a key as a tuple"""
        return tuple([key_dict[key] for key in self.keys])

    @staticmethod
    def decimalize(data: dict) -> dict:
        """Convert any numerical values to Decimal"""
        return {key: Decimal(value) if type(value) in [int, float] else value for key, value in data.items()}

    def get_item(self, Key: dict) -> dict:
        """Get a table row"""
        if (
            self.policy not in (CONSTANTS.POLICIES.TABLE_READ, CONSTANTS.POLICIES.TABLE_RW)
        ) and not self.SECRET_OVERRIDE:
            raise ClientError({"Error": {"Code": "AccessDeniedException", "Message": "Permission Denied"}}, "get_item")
        key = self._key(Key)
        return {"Item": self.records[key]} if key in self.records else {}

    def delete_item(self, Key: dict):
        """Delete a table row"""
        if (self.policy != CONSTANTS.POLICIES.TABLE_RW) and not self.SECRET_OVERRIDE:
            raise ClientError(
                {"Error": {"Code": "AccessDeniedException", "Message": "Permission Denied"}}, "delete_item"
            )
        key = self._key(Key)
        if key in self.records:
            del self.records[key]

    def put_item(self, Item: dict) -> None:
        """Write a table row"""
        if (self.policy != CONSTANTS.POLICIES.TABLE_RW) and not self.SECRET_OVERRIDE:
            raise ClientError({"Error": {"Code": "AccessDeniedException", "Message": "Permission Denied"}}, "put_item")
        self.records[self._key(Item)] = Item

    def query(self, KeyConditionExpression):
        """Query a database"""
        # Not sure it's worth the hassle to try and implement this, so let's just return everything
        return {"Items": list(self.records.values())}

    def scan(self):
        """Scan all records in a database"""
        return {"Items": list(self.records.values())}

    def update_item(
        self, Key: dict, UpdateExpression: str, ConditionExpression: str, ExpressionAttributeValues: dict
    ) -> None:
        if (self.policy != CONSTANTS.POLICIES.TABLE_RW) and not self.SECRET_OVERRIDE:
            raise ClientError({"Error": {"Code": "AccessDeniedException", "Message": "Permission Denied"}}, "get_item")
        key = self._key(Key)
        record = self.records[key]
        for old, value in ExpressionAttributeValues.items():
            UpdateExpression = UpdateExpression.replace(old, str(value))
            ConditionExpression = ConditionExpression.replace(old, str(value))
        match = CONSTANTS.REG_EX.SET_SEARCH.search(UpdateExpression)
        assert match
        if eval(ConditionExpression, locals=record):
            record[match.group(1)] = eval(match.group(2), locals=record)
        else:
            raise ConditionFailed()


@dataclass
class HackBoto(Template):
    """Hacked replacement for boto3"""

    users: dict[UserId, list[GroupId]] = field(default_factory=dict)
    tables: dict[ResourceName, Table] = field(default_factory=dict)
    s3_objects: dict[str, str] = field(default_factory=dict)
    invalidations: list[Any] = field(default_factory=list)

    def apply_hack(self):
        """Apply the hack so boto3 runs locally instead of contacting the cloud"""
        self.load()

        # Loop over the resources and find the tables and serverless functions
        for key, value in self.template_dict["Resources"].items():
            properties = value.get("Properties", {})
            match value["Type"]:
                case CONSTANTS.TEMPLATE_TYPES.TABLE:
                    # Find the table keys
                    keys = [attribute["AttributeName"] for attribute in properties.get("KeySchema", [])]

                    # Create the table
                    self.tables[key] = Table(keys)

        # Replace some environment variables with constants
        for function in self.functions:
            for var_name in function.env_vars:
                if var_name in ENV_VAR_CONSTS:
                    function.env_vars[var_name] = ENV_VAR_CONSTS[var_name]  # noqa

        boto3.resource = self
        boto3.client = self
        jwt.decode = hack_jwt_decode
        jwt.PyJWKClient = Mock()

    def __call__(self, resource: str):
        """DynamoDB, s3, cognito-idp, and cloudfront are the only supported resources"""
        assert resource in ["dynamodb", "s3", "cognito-idp", "cloudfront"]
        return self

    def Table(self, name: ResourceName) -> Table:
        """Fetch a DynamoDB table by name"""
        return self.tables[name]

    def put_object(self, Bucket: str, Key: str, Body: str, ContentType="", CacheControl="") -> None:
        """Save an object in s3"""
        LOG.info("s3.put_object(%s=%r)", Key, Body)
        self.s3_objects[Key] = Body

    def create_invalidation(self, **kwargs) -> None:
        """Invalidate the cache on a S3 file"""
        self.invalidations.append(kwargs)

    def list_objects_v2(self, Bucket: str, Prefix: str) -> dict[str, Any]:
        """List all objects under the prefix"""
        if Prefix.startswith(f"{CONSTANTS.PATHS.STREAMING}/"):
            keys = []
            download_path = CONSTANTS.PATHS.ROOT / CONSTANTS.PATHS.DOWNLOADS / Prefix
            for path in download_path.glob("*"):
                if path.is_file():
                    parts = []
                    while path.name != CONSTANTS.PATHS.DOWNLOADS:
                        parts.insert(0, path.name)
                        path = path.parent
                    keys.append({"Key": "/" + "/".join(parts)})
        else:
            keys = [{"Key": key} for key in self.s3_objects if key.startswith(Prefix)]
        return {"Contents": keys}

    def get_object(self, Bucket: str, Key: str):
        """Fetch an object from s3"""
        body = Mock()
        body.read.return_value = self.s3_objects[Key]
        return {"Body": body}

    def delete_objects(self, Bucket: str, Delete: dict[str, Any]) -> None:
        """Delete objects from s3"""
        for key_dict in Delete["Objects"]:
            del self.s3_objects[key_dict["Key"]]

    @staticmethod
    def generate_presigned_url(ClientMethod: str, Params: dict[str, Any], ExpiresIn: int) -> str:
        """Generate a mock presigned URL for downloading a mock file"""
        return f"/{CONSTANTS.PATHS.DOWNLOADS}/{Params['Key'].replace(' ', '%20')}?auth_id=1234567890"

    def batch_get_item(self, RequestItems: dict) -> dict:
        """Execute a batch of item fetches"""
        result = {"UnprocessedKeys": [], "Responses": {}}
        for table_name, keys_dict in RequestItems.items():
            table = self.tables[table_name]
            result["Responses"][table_name] = []
            for key_dict in keys_dict["Keys"]:
                response = table.get_item(Key=key_dict)
                if "Item" in response:
                    result["Responses"][table_name].append(response["Item"])
        return result

    def apply_policies(self, function: Function) -> None:
        """Apply a function's security policies to the tables"""
        # Set the environment variables
        for env_var, resource_name in function.env_vars.items():
            os.environ[env_var] = resource_name

        # Set the policies
        for policy, resource_name in function.policies:
            if resource_name in self.tables:
                self.tables[resource_name].policy = policy

    def call_func(self, path: str, method: str, headers, body: str, params: dict | str = "") -> dict:
        """Execute a lambda function from a web server request"""
        event = {
            "body": body,
            "headers": headers,
            "requestContext": {"http": {"method": method.upper(), "sourceIp": "1.2.3.4"}},
        }

        if isinstance(params, dict):
            event["rawQueryString"] = urlencode(params, doseq=True)
        elif params:
            event["rawQueryString"] = params

        for function in self.functions:
            if method == function.method:
                match = function.path.search(path)
                if match:
                    if match.groupdict():
                        event["pathParameters"] = match.groupdict()
                    self.apply_policies(function)

                    user_id = headers.get("authorization")
                    if user_id and user_id.startswith("bearer "):
                        user_id = user_id[7:]
                    user = self.users.get(user_id)
                    if user:
                        event["requestContext"] = {"authorizer": {"jwt": {"claims": {"sub": user_id}}}}
                        groups = self.users[UserId(user_id)]
                        if groups:
                            event["requestContext"]["authorizer"]["jwt"]["claims"]["cognito:groups"] = (
                                "[%s]" % " ".join(groups)
                            )

                    return function(event, {})

        return {"statusCode": HTTPStatus.NOT_FOUND, "headers": {"content-type": "application/json"}}

    @staticmethod
    def admin_get_user(UserPoolId, Username):
        """Get a mock user"""
        return {"UserAttributes": [{"Name": "email", "Value": "address@example.com"}]}
