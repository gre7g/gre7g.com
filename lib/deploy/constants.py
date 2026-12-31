"""Various constants"""

from enum import auto, StrEnum, Enum
from pathlib import Path
import re
from typing import NewType, Any

# Types:
# NewType aliases are plain str at runtime; they exist so mypy catches mixed-up identifiers.
AuditObj = dict[str, Any]
AuditPath = NewType("AuditPath", Path)
AuditPair = tuple[AuditPath, AuditObj]
EnvVar = NewType("EnvVar", str)
Filename = NewType("Filename", str)
GroupId = NewType("GroupId", str)
OrderId = NewType("OrderId", str)
PresignedUrl = NewType("PresignedUrl", str)
PresignedDict = dict[Filename, PresignedUrl | None]
ResourceName = NewType("ResourceName", str)
PolicyName = NewType("PolicyName", str)
ProductId = NewType("ProductId", str)
Timestamp = NewType("Timestamp", str)
UserId = NewType("UserId", str)
Policies = list[tuple[PolicyName, ResourceName]]


class MonthSelect(Enum):
    """Month select options"""

    LAST_MONTH = auto()
    CURRENT_MONTH = auto()


class AuditLogEvent(StrEnum):
    """Audit log event types (the lowercase member name is stored as the "event" field)"""

    REGISTER_CLICK = auto()
    PLACE_ORDER = auto()
    CONFIRM_ORDER = auto()
    CART_MERGE = auto()
    ROYALTY_CALCULATED = auto()
    ROYALTY_PAID = auto()


class ProductStatus(StrEnum):
    """Item statuses (stored as the lowercase member name)"""

    AVAILABLE = auto()
    SOLD_OUT = auto()
    ORDERED = auto()
    CANCELED = auto()
    SHIPPED = auto()
    PARTIAL = auto()
    DOWNLOADED = auto()
    REFUNDED = auto()


class AuthenticationRequired(StrEnum):
    """Authentication required at the lambda level

    Set as the "AUTH_REQUIRED" class attribute on a "LambdaBase" subclass. A failed check raises
    "PermissionError", which is returned as 403 Forbidden.
    """

    # Basic rights
    NONE = auto()  # Anyone may call
    GUEST = auto()  # Requires an x-guest-id header
    USER = auto()  # Requires a valid Cognito bearer token
    GUEST_OR_USER = auto()  # Requires either identity
    GUEST_AND_USER = auto()  # Requires both, e.g. to merge a guest cart into a user's cart at login


class ProductMix(StrEnum):
    """Describes a mix of products (physical vs. digital), used to decide on shipping and login requirements"""

    NONE = auto()
    ALL_DIGITAL = auto()
    ALL_PHYSICAL = auto()
    MIX_OF_TYPES = auto()


class Validate(Enum):
    """On REST transactions, which portions of the dialogue should be validated?"""

    RQ_AND_RS = auto()
    RQ_ONLY = auto()
    RS_ONLY = auto()
    CSRF_ONLY = auto()
    NOTHING = auto()


class AuthException(Exception):
    """Authentication required (mapped to 401 Unauthorized; raised by handlers, not by the base class)"""


class CSRFException(Exception):
    """CSRF expired or could not be authenticated (mapped to the 419 PAGE_EXPIRED status)"""


class OutOfStockException(Exception):
    """Low stock error thrown with a comma-delimited list of product IDs"""


class ServiceUnavailableException(Exception):
    """Service unavailable"""


# Note: these classes are never instantiated. I just use classes to organize these constants hierarchically.


class CONSTANTS:
    class DATABASE:
        # DynamoDB's limit on keys per BatchGetItem request
        MAX_ITEMS_PER_BATCH = 100
        # Schema version written to every row; bump it and add an upgrade_N_to_N+1 method on schema changes
        TABLE_VERSION = 2

    class DIST:
        GRE7G_COM = "gre7g-com"
        RUN_LOCALLY = "LOCAL"
        RUN_BRIEF = "BRIEF"
        PRODUCTION = "prod"

    class DOWNLOAD:
        AUTH_WINDOW = 3600  # 1 hour authentication to download the files
        BUCKET = "gre7g-com-downloads"  # S3 bucket holding purchasable download files

    class ENV_VAR_NAMES:
        AWS_FUNC = "AWS_LAMBDA_FUNCTION_NAME"
        AUDIT_LOG_STORAGE = "AUDIT_LOG_STORAGE"
        CARTS_TABLE = "CARTS_TABLE"
        CSRF_SECRET_KEY = "CSRF_SECRET_KEY"
        JWT_ISSUER = "JWT_ISSUER"
        JWKS_URI = "JWKS_URI"
        GMAIL_APP_PASSWORD = "GMAIL_APP_PASSWORD"
        GMAIL_SERVER = "GMAIL_SERVER"
        ORDERS_TABLE = "ORDERS_TABLE"
        PAYPAL_CLIENT_ID = "PAYPAL_CLIENT_ID"
        PAYPAL_SANDBOX = "PAYPAL_SANDBOX"
        PAYPAL_CLIENT_SECRET = "PAYPAL_CLIENT_SECRET"
        PRODUCTS_TABLE = "PRODUCTS_TABLE"
        SANDBOX_PAYPAL_CLIENT_ID = "SANDBOX_PAYPAL_CLIENT_ID"
        SANDBOX_PAYPAL_CLIENT_SECRET = "SANDBOX_PAYPAL_CLIENT_SECRET"
        STACK_NAME = "STACK-NAME"
        USER_POOL = "USER_POOL"
        USERS_TABLE = "USERS_TABLE"
        VACATION = "VACATION"
        WEB_DISTRIBUTION_ID = "WEB_DISTRIBUTION_ID"
        WEB_FILE_STORAGE = "WEB_FILE_STORAGE"

    class ERROR:
        # Non-standard "Page Expired" status (popularized by Laravel); not in HTTPStatus
        PAGE_EXPIRED = 419

    class LOGGING:
        MAX_BYTES = 20000
        BACKUP_FILES = 5

    class MAIL:
        # Used as sender, recipient, and SMTP login
        GMAIL_ADDRESS = "gre7g.luterman@gmail.com"
        # SMTP submission port; the connection starts in plaintext and is upgraded with STARTTLS
        SMTP_PORT = 587
        TIMEOUT = 10  # 10s

    class PATHS:
        ROOT = Path(__file__).resolve().parents[2]
        API_YAML = ROOT / "api.yaml"
        AUDIT_LOG = ROOT / "audit_log" / "audit.log"
        CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
        DEV_REQUIREMENTS = ROOT / "dev-requirements.txt"
        DIST = ROOT / "dist"
        ASSETS = DIST / "assets"
        DOWNLOADS = "downloads"
        INDEX = DIST / "index.html"
        LIB = ROOT / "lib"
        DEPLOY = LIB / "deploy"
        LIB_REQUIREMENTS = DEPLOY / "requirements.txt"
        ROOT_REQUIREMENTS = ROOT / "requirements.txt"
        SCRIPTS = ROOT / "scripts"
        SOURCE = ROOT / "src"
        PAGEFIND = ROOT / "pagefind"
        SPIDER = ROOT / "spider"
        BOOKS = SPIDER / "books"
        PATREON = SPIDER / "patreon"
        SITE = SPIDER / "site"
        STORAGE_JSON = SPIDER / "storage.json"
        SRC_API_REQUIREMENTS = SOURCE / "api" / "requirements.txt"
        STREAMING = "streaming"
        TEMPLATE = ROOT / "template.yaml"
        TESTS = ROOT / "tests"
        TEST_CONFIG = TESTS / "resources" / "config.json"
        TEST_ASSETS = TESTS / "typescript" / "assets"
        TEST_REQUIREMENTS = TESTS / "requirements.txt"

    class POLICIES:
        S3_READ = "S3ReadPolicy"
        S3_RW = "S3CrudPolicy"
        TABLE_READ = "DynamoDBReadPolicy"
        TABLE_RW = "DynamoDBCrudPolicy"

    class PURCHASE:
        CURRENCY = "USD"
        PHYSICAL_MEDIA = ["paperback", "jewelry"]
        # $5.99 for shipping paperbacks and jewelry in the US
        PHYSICAL_SHIPPING = 5.99

    class REG_EX:
        CASE_CHANGE = re.compile(r"(.)([A-Z][a-z]+)")
        CASE_CHANGE_WITH_DIGITS = re.compile(r"([a-z0-9])([A-Z])")
        HEAD_RANGE = re.compile(r"bytes=(\d+)-(\d*)")
        # Splits the captured REQUIRES list into individual requirement names
        NAME = re.compile(r"\w+")
        PARAMETERS = re.compile(r"\{(\w+)}")
        SET_SEARCH = re.compile(r"SET (\w+) = (.+)")
        SUB_REF = re.compile(r"!(Ref|Sub|GetAtt|If|Equals)\b")
        # Note: the requirements list could span multiple lines, so for the simplicity of parsing, keep REQUIRES at the
        # end of the docstring.
        REQUIREMENTS = re.compile(r"^REQUIRES:\s+([\w\s,]+)", re.M)
        PAGEFIND = re.compile("^/pagefind/([^?]+)")

    class SECURITY:
        # Only asymmetric algorithms are accepted. Allowing HS* would let an attacker sign tokens using the public key
        # as an HMAC secret.
        SIGN_ALGORITHMS = ["RS256", "RS384", "RS512", "ES256", "ES384", "ES512"]
        CSRF_LIFETIME = 300  # 5 minutes
        # Lowercase because API Gateway HTTP APIs deliver header names lowercased
        CSRF_HEADER = "x-csrf-token"

    class TEMPLATE_TYPES:
        TABLE = "AWS::DynamoDB::Table"
        FUNCTION = "AWS::Serverless::Function"

    class TESTING:
        DELAY_SERVER_START = 0.2  # 200 ms
        MOUTHY_LOGS = ["boto3", "botocore", "urllib3"]
        SERVER_PORT = 8080
        STREAM_CHUNKS = 65536
        # Minimum Lambda timeouts (seconds) for functions that talk to slow external services
        EMAIL_TIMEOUT = 30
        S3_TIMEOUT = 30

    class USER_STATUS:
        LOGGED_IN = "logged_in"
        MAY_LOG_IN = "may_log_in"
        MUST_LOG_IN = "must_log_in"
