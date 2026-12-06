"""Various utilities for audit logging

Audit events are written as individual JSON objects to the S3 bucket named by the "AUDIT_LOG_STORAGE" environment
variable, under "monthly/YYYY-MM/<uuid>.json". Writes happen in a background thread so the lambda can keep working while
the S3 request is in flight.
"""

from aws_lambda_powertools import Logger
import boto3
from datetime import datetime, UTC, timedelta
import json
import logging
import os
from threading import Thread
from typing import Any
from uuid import uuid1

from constants import AuditLogEvent, CONSTANTS, MonthSelect, AuditObj, AuditPair, AuditPath

# Constants:
# Use the Powertools structured logger when running inside Lambda, plain stdlib logging otherwise (tests, local runs).
LOG = Logger(__name__) if os.getenv(CONSTANTS.ENV_VAR_NAMES.AWS_FUNC) else logging.getLogger(__name__)


def audit_log(event: AuditLogEvent, **kwargs: Any) -> Thread:
    """Log an event to the audit log

    The S3 upload runs on a new, already-started thread. The caller is responsible for joining it before the Lambda
    invocation returns; otherwise the runtime may freeze the process and the write could be delayed or lost.
    "LambdaBase.audit_log" collects these threads and "LambdaBase.__call__" joins them.

    Args:
        event: The type of event being logged.
        **kwargs: Extra JSON-serializable fields to record. These are merged over the base record, so a "timestamp"
            or "event" keyword would override the generated values.

    Returns:
        The started thread performing the upload. Exceptions raised in the thread are not propagated to the caller.

    Raises:
        KeyError: If "AUDIT_LOG_STORAGE" is not set (raised synchronously, before the thread starts).
    """
    now = datetime.now(UTC)
    data = {"timestamp": now.isoformat(), "event": event.value}
    # The client, bucket, key, and body are all resolved here on the calling thread; only the network call itself
    # happens in the background.
    thread = Thread(
        target=boto3.client("s3").put_object,
        kwargs={
            "Bucket": os.environ[CONSTANTS.ENV_VAR_NAMES.AUDIT_LOG_STORAGE],
            # Partition by month for easy browsing/lifecycle rules; a UUID filename keeps concurrent writes from
            # colliding.
            "Key": f"monthly/{now.strftime('%Y-%m')}/{str(uuid1())}.json",
            "Body": json.dumps(data | kwargs),
        },
    )
    thread.start()
    return thread


def get_sorted_records(bucket: str, select: MonthSelect) -> list[AuditPair]:
    """Return all records for the given month, sorted by timestamp."""
    # Convert MonthSelect into %Y-%m format
    sometime_this_month = datetime.now()
    sometime_last_month = datetime(sometime_this_month.year, sometime_this_month.month, 1) - timedelta(days=1)
    month = sometime_this_month if select == MonthSelect.CURRENT_MONTH else sometime_last_month
    month_str = month.strftime("%Y-%m")

    # Scan records in month
    s3 = boto3.client("s3")
    LOG.info("Fetching records for month %s", month_str)
    items = s3.list_objects_v2(Bucket=bucket, Prefix=f"monthly/{month_str}").get("Contents", [])

    # Fetch all the month's records
    record_pairs: list[AuditPair] = []
    for index, item in enumerate(items):
        LOG.info("Processing record %d of %d", index + 1, len(items))
        key = AuditPath(item["Key"])
        response = s3.get_object(Bucket=bucket, Key=key)
        record = AuditObj(json.loads(response["Body"].read().decode("utf-8")))
        record_pairs.append((key, record))

    # Return sorted by timestamp
    return sorted(record_pairs, key=lambda record_pair: record_pair[1]["timestamp"])
