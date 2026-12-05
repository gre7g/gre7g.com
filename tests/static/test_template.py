"""Check if the template.json includes everything we expect

Each Lambda source file declares the AWS resources it needs in its module docstring with a line such as
"REQUIRES: CartsRW, OrdersRead" (or "REQUIRES: none"). These tests confirm that template.yaml grants each
function the environment variables, IAM policies, and timeouts those requirements imply.
"""

import logging
from unittest import TestCase

from constants import CONSTANTS
from lib.local.template import Template

# Constants:
LOG = logging.getLogger(__name__)


class TestTemplate(TestCase):
    """Test template.json"""

    def setUp(self) -> None:
        """Load template.yaml and attach each function's declared REQUIRES set from its source file"""
        self.template = Template(CONSTANTS.PATHS.TEMPLATE)
        self.template.load()
        for function in self.template.functions:
            with function.file_path.open("rt") as file_obj:
                source = file_obj.read()
            match = CONSTANTS.REG_EX.REQUIREMENTS.search(source)
            assert match, f"{function.name} has no requirements"
            requirements = CONSTANTS.REG_EX.NAME.findall(match.group(1))
            assert requirements, f"Found no requirements for {function.name}"
            # "REQUIRES: none" means the function needs no extra resources
            function.requirements = set([] if requirements == ["none"] else requirements)

    def test_requirements(self):
        """Function requirements must be met in configuration template"""
        for function in self.template.functions:
            # Required for each function
            function.check_env_var(CONSTANTS.ENV_VAR_NAMES.JWKS_URI)
            function.check_env_var(CONSTANTS.ENV_VAR_NAMES.CSRF_SECRET_KEY)

            # Requirements as listed in docstring
            for requirement in function.requirements:
                # Each requirement maps to the env vars / policies / timeouts it needs. Unrecognized names are
                # silently ignored (there is no default case).
                match requirement:
                    case "AuditRW":
                        function.check_timeout(CONSTANTS.TESTING.S3_TIMEOUT)
                        function.check_env_var(CONSTANTS.ENV_VAR_NAMES.AUDIT_LOG_STORAGE)
                        function.check_policy(CONSTANTS.POLICIES.S3_RW, "AuditLogStorage")
                    case "CartsRead":
                        function.check_env_var("CARTS_TABLE")
                        function.check_policy(CONSTANTS.POLICIES.TABLE_READ, "CartsTable")
                    case "CartsRW":
                        function.check_env_var("CARTS_TABLE")
                        function.check_policy(CONSTANTS.POLICIES.TABLE_RW, "CartsTable")
                    case "DownloadsRead":
                        function.check_policy(CONSTANTS.POLICIES.S3_READ, "gre7g-com-downloads")
                    case "GetUser":
                        function.check_env_var(CONSTANTS.ENV_VAR_NAMES.USER_POOL)
                        function.check_policy("cognito-idp:AdminGetUser", "UserPool.Arn")
                    case "Gmail":
                        function.check_env_var(CONSTANTS.ENV_VAR_NAMES.GMAIL_APP_PASSWORD)
                        function.check_env_var(CONSTANTS.ENV_VAR_NAMES.GMAIL_SERVER)
                        function.check_timeout(CONSTANTS.TESTING.EMAIL_TIMEOUT)
                    case "OrdersRead":
                        function.check_env_var("ORDERS_TABLE")
                        function.check_policy(CONSTANTS.POLICIES.TABLE_READ, "OrdersTable")
                    case "OrdersRW":
                        function.check_env_var("ORDERS_TABLE")
                        function.check_policy(CONSTANTS.POLICIES.TABLE_RW, "OrdersTable")
                    case "ProductsRead":
                        function.check_env_var("PRODUCTS_TABLE")
                        function.check_policy(CONSTANTS.POLICIES.TABLE_READ, "ProductsTable")
                    case "ProductsRW":
                        function.check_env_var("PRODUCTS_TABLE")
                        function.check_policy(CONSTANTS.POLICIES.TABLE_RW, "ProductsTable")
                    case "UsersRead":
                        function.check_env_var("USERS_TABLE")
                        function.check_policy(CONSTANTS.POLICIES.TABLE_READ, "UsersTable")
                    case "UsersRW":
                        function.check_env_var("USERS_TABLE")
                        function.check_policy(CONSTANTS.POLICIES.TABLE_RW, "UsersTable")
                    case _:
                        raise ValueError(f"Unknown REQUIRES: {requirement}")
