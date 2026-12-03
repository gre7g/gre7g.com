"""Utility functions for managing users"""

import boto3
from dataclasses import dataclass, field
import logging
from secrets import choice, randbelow
from string import ascii_uppercase, ascii_lowercase, digits
from typing import Any, NewType

from constants import UserId, GroupId

# Constants:
LOG = logging.getLogger(__name__)
ADMIN_GROUP_NAME = GroupId("root")
USER_EMAIL = "user@example.test"
ADMIN_EMAIL = "admin@example.test"
# Randomly chosen values:
REG_USER_ID = UserId("f65b7878-a973-11f1-874a-64d69adcd141")
ADMIN_USER_ID = UserId("0a0ae688-a974-11f1-a41f-64d69adcd141")

# Password constants:
PASS_LENGTH = 32
SYMBOLS = "^$*.[]{}()?\"!@#%&/\\,><':;|_~`=-"
MIN_UPPER = 1
MIN_LOWER = 1
MIN_DIGITS = 1
MIN_SYMBOLS = 1

# Types:
RegularUser = NewType("RegularUser", "CognitoUser")
AdminUser = NewType("AdminUser", "CognitoUser")


@dataclass
class CognitoUser:
    """Represents a user in Cognito"""

    user_pool: str
    user_pool_client: str
    email: str
    password: str | None = None
    user_id: str | None = None
    access_token: str | None = None
    id_token: str | None = None
    refresh_token: str | None = None

    cognito: Any = field(default_factory=lambda: boto3.client("cognito-idp"))

    def __post_init__(self) -> None:
        """Post initialization code"""
        if self.password is None:
            self.password = self.random_password()

    @staticmethod
    def random_password() -> str:
        """Generate a random password that meets AWS Cognito requirements"""
        while True:
            # The following code favors lowercase, but I like lowercase, and with a 32 character length, there's still
            # tons of entropy.
            num_upper = randbelow(8) + MIN_UPPER
            num_digits = randbelow(8) + MIN_DIGITS
            num_symbols = randbelow(8) + MIN_SYMBOLS
            num_lower = PASS_LENGTH - num_upper - num_digits - num_symbols
            if num_lower >= MIN_LOWER:
                break  # should always be
        characters = (
            [choice(ascii_uppercase) for _ in range(num_upper)]
            + [choice(ascii_lowercase) for _ in range(num_lower)]
            + [choice(digits) for _ in range(num_digits)]
            + [choice(SYMBOLS) for _ in range(num_symbols)]
        )
        for index in range(PASS_LENGTH):
            swap_index = randbelow(PASS_LENGTH)
            characters[index], characters[swap_index] = characters[swap_index], characters[index]
        return "".join(characters)

    def delete(self) -> None:
        """Delete user from Cognito"""
        self.cognito.admin_delete_user(UserPoolId=self.user_pool, Username=self.email)

    def create_user(self) -> None:
        """Create user in Cognito"""
        try:
            response = self.cognito.admin_create_user(
                UserPoolId=self.user_pool,
                Username=self.email,
                UserAttributes=[
                    {"Name": "email", "Value": self.email},
                    {"Name": "email_verified", "Value": "true"},
                ],
                MessageAction="SUPPRESS",
            )
            # Technically, I think you should search through response["User"]["Attributes"] for a list item that's a dict
            # with "Name": "sub" to get "Value", but this is the same data and so much simpler.
            self.user_id = response["User"]["Username"]
        except:
            pass

        self.set_password()

    def set_password(self) -> None:
        """Set a permanent password for the user"""
        self.cognito.admin_set_user_password(
            UserPoolId=self.user_pool, Username=self.email, Password=self.password, Permanent=True
        )

    def add_admin(self) -> None:
        """Assign admin privileges to a user"""
        self.cognito.admin_add_user_to_group(UserPoolId=self.user_pool, Username=self.email, GroupName=ADMIN_GROUP_NAME)

    def authenticate(self) -> None:
        """Log a user in and get the appropriate authority tokens"""
        response = self.cognito.initiate_auth(
            AuthFlow="USER_PASSWORD_AUTH",
            AuthParameters={"USERNAME": self.email, "PASSWORD": self.password},
            ClientId=self.user_pool_client,
        )
        result = response["AuthenticationResult"]
        self.id_token = result["IdToken"]
        self.access_token = result["AccessToken"]
        self.refresh_token = result["RefreshToken"]

    @classmethod
    def create_users(cls, user_pool: str, user_pool_client: str) -> RegularUser:  # tuple[RegularUser, AdminUser]:
        """Create a privileged user and a regular user"""
        cognito = boto3.client("cognito-idp")

        regular_user = CognitoUser(user_pool, user_pool_client, USER_EMAIL)
        try:
            regular_user.delete()
        except cognito.exceptions.UserNotFoundException:
            pass
        regular_user.create_user()
        regular_user.authenticate()

        # admin_user = CognitoUser(user_pool, user_pool_client, ADMIN_EMAIL)
        # try:
        #     admin_user.delete()
        # except cognito.exceptions.UserNotFoundException:
        #     pass
        # admin_user.create_user()
        # admin_user.add_admin()
        # admin_user.authenticate()

        return RegularUser(regular_user)  # , AdminUser(admin_user)
