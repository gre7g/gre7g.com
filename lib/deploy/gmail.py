"""Utilities for sending notification e-mail to the site owner through Gmail's SMTP server"""

from aws_lambda_powertools import Logger
from email.message import EmailMessage
import logging
import os
import smtplib
import ssl

from constants import CONSTANTS

# Constants:
# Use the Powertools structured logger when running inside Lambda, plain stdlib logging otherwise (tests, local runs).
LOG = Logger(__name__) if os.getenv(CONSTANTS.ENV_VAR_NAMES.AWS_FUNC) else logging.getLogger(__name__)


def send_email_home(subject: str, message: str) -> bool:  # pragma: no cover
    """Send an e-mail to the site owner (returns success)

    Requires the "GMAIL_SERVER" and "GMAIL_APP_PASSWORD" environment variables. The password must be a Google
    "app password", since Gmail rejects plain account passwords for SMTP logins.

    Args:
        subject: Subject line of the message.
        message: Plain-text body of the message.

    Returns:
        True if the message was handed off to the SMTP server, False on any failure. Failures (including missing
        environment variables) are logged and never raised, so a mail problem can't fail the calling request.
    """
    try:

        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = CONSTANTS.MAIL.GMAIL_ADDRESS
        msg["To"] = CONSTANTS.MAIL.GMAIL_ADDRESS
        msg.set_content(message)

        context = ssl.create_default_context()
        with smtplib.SMTP(
            os.environ[CONSTANTS.ENV_VAR_NAMES.GMAIL_SERVER], CONSTANTS.MAIL.SMTP_PORT, timeout=CONSTANTS.MAIL.TIMEOUT
        ) as server:
            # EHLO must be repeated after STARTTLS: the server re-advertises its capabilities (including AUTH) only
            # over the encrypted channel.
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
            server.login(CONSTANTS.MAIL.GMAIL_ADDRESS, os.environ[CONSTANTS.ENV_VAR_NAMES.GMAIL_APP_PASSWORD])
            server.send_message(msg)

        return True

    except:
        LOG.exception("Failed to send email")
        return False
