"""Check if the template.json includes everything we expect

Each Lambda source file declares the AWS resources it needs in its module docstring with a line such as
"REQUIRES: CartsRW, OrdersRead" (or "REQUIRES: none"). These tests confirm that template.yaml grants each
function the environment variables, IAM policies, and timeouts those requirements imply.
"""

from enum import Enum, auto
import logging
from unittest import TestCase

from constants import CONSTANTS
from lib.local.template import Template

# Constants:
LOG = logging.getLogger(__name__)


class CheckType(Enum):
    ENV_VAR = auto()
    POLICY = auto()
    TIMEOUT = auto()


TESTS = {
    "AuditRW": [
        (CheckType.TIMEOUT, CONSTANTS.TESTING.S3_TIMEOUT),
        (CheckType.ENV_VAR, CONSTANTS.ENV_VAR_NAMES.AUDIT_LOG_STORAGE),
        (CheckType.POLICY, (CONSTANTS.POLICIES.S3_RW, "AuditLogStorage")),
    ],
    "CartsRead": [
        (CheckType.ENV_VAR, "CARTS_TABLE"),
        (CheckType.POLICY, (CONSTANTS.POLICIES.TABLE_READ, "CartsTable")),
    ],
    "CartsRW": [
        (CheckType.ENV_VAR, "CARTS_TABLE"),
        (CheckType.POLICY, (CONSTANTS.POLICIES.TABLE_RW, "CartsTable")),
    ],
    "DownloadsRead": [
        (CheckType.POLICY, (CONSTANTS.POLICIES.S3_READ, "gre7g-com-downloads")),
    ],
    "GetUser": [
        (CheckType.ENV_VAR, CONSTANTS.ENV_VAR_NAMES.USER_POOL),
        (CheckType.POLICY, ("cognito-idp:AdminGetUser", "UserPool.Arn")),
    ],
    "Gmail": [
        (CheckType.ENV_VAR, CONSTANTS.ENV_VAR_NAMES.GMAIL_APP_PASSWORD),
        (CheckType.ENV_VAR, CONSTANTS.ENV_VAR_NAMES.GMAIL_SERVER),
        (CheckType.TIMEOUT, CONSTANTS.TESTING.EMAIL_TIMEOUT),
    ],
    "OrdersRead": [
        (CheckType.ENV_VAR, "ORDERS_TABLE"),
        (CheckType.POLICY, (CONSTANTS.POLICIES.TABLE_READ, "OrdersTable")),
    ],
    "OrdersRW": [
        (CheckType.ENV_VAR, "ORDERS_TABLE"),
        (CheckType.POLICY, (CONSTANTS.POLICIES.TABLE_RW, "OrdersTable")),
    ],
    "ProductsRead": [
        (CheckType.ENV_VAR, "PRODUCTS_TABLE"),
        (CheckType.POLICY, (CONSTANTS.POLICIES.TABLE_READ, "ProductsTable")),
    ],
    "ProductsRW": [
        (CheckType.ENV_VAR, "PRODUCTS_TABLE"),
        (CheckType.POLICY, (CONSTANTS.POLICIES.TABLE_RW, "ProductsTable")),
    ],
    "UsersRead": [
        (CheckType.ENV_VAR, "USERS_TABLE"),
        (CheckType.POLICY, (CONSTANTS.POLICIES.TABLE_READ, "UsersTable")),
    ],
    "UsersRW": [
        (CheckType.ENV_VAR, "USERS_TABLE"),
        (CheckType.POLICY, (CONSTANTS.POLICIES.TABLE_RW, "UsersTable")),
    ],
    "WebRW": [
        (CheckType.TIMEOUT, CONSTANTS.TESTING.S3_TIMEOUT),
        (CheckType.ENV_VAR, CONSTANTS.ENV_VAR_NAMES.WEB_DISTRIBUTION_ID),
        (CheckType.ENV_VAR, CONSTANTS.ENV_VAR_NAMES.WEB_FILE_STORAGE),
        (CheckType.POLICY, (CONSTANTS.POLICIES.S3_RW, "WebFileStorage")),
        (
            CheckType.POLICY,
            (
                "cloudfront:CreateInvalidation",
                "arn:aws:cloudfront::${AWS::AccountId}:distribution/${WebDistribution}",
            ),
        ),
    ],
}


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
            # Some environment variables are required for each function
            env_vars = {CONSTANTS.ENV_VAR_NAMES.JWKS_URI: True, CONSTANTS.ENV_VAR_NAMES.CSRF_SECRET_KEY: True}
            policies = []
            not_policies = []
            timeout = None

            # Sanity check the requirements in the docstring
            for requirement in function.requirements:
                assert requirement in TESTS, f"Unknown requirement {requirement} for function {function.name}"

            # Loop over the known tests
            for requirement, details in TESTS.items():
                for detail in details:
                    match detail[0]:
                        case CheckType.ENV_VAR:
                            if requirement in function.requirements:
                                env_vars[detail[1]] = True
                            else:
                                env_vars.setdefault(detail[1], False)

                        case CheckType.POLICY:
                            if requirement in function.requirements:
                                policies.append(detail[1])
                            else:
                                not_policies.append(detail[1])

                        case CheckType.TIMEOUT:
                            if requirement in function.requirements:
                                timeout = max(timeout or 0, detail[1])

            # Check the requirements
            failures = []
            filename = f"{function.handler[:-15]}.py"
            for env_var, required in env_vars.items():
                if required and (env_var not in function.env_vars):
                    failures.append(f"{filename} must have access to {env_var}")
                elif (not required) and (env_var in function.env_vars):
                    failures.append(f"{filename} doesn't need access to {env_var}")
            for policy in policies:
                if policy not in function.policies:
                    failures.append(f"{filename} must have {policy[0]} on {policy[1]}")
            for policy in not_policies:
                if policy in function.policies:
                    failures.append(f"{filename} doesn't need {policy[0]} on {policy[1]}")
            if timeout is None:
                if function.timeout is not None:
                    failures.append(f"{filename} doesn't need a timeout")
            else:
                if function.timeout < timeout:
                    failures.append(f"{filename} must have a timeout of {timeout}")

            if failures:
                for failure in failures:
                    print(failure)
            assert not failures
