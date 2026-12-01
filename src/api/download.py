"""
Get download

GET /api/v1/download/{download_id}/{track_num}. Returns a signed URL for an audio track.

REQUIRES: DownloadsRead
"""

from aws_lambda_powertools import Logger
from aws_lambda_powertools.utilities.typing import LambdaContext
import boto3
import logging
import os
from typing import Any

from constants import CONSTANTS
from database import PresignedUrl, Filename
from lambda_base import LambdaBase

# Constants:
LOG = Logger(__name__) if os.getenv(CONSTANTS.ENV_VAR_NAMES.AWS_FUNC) else logging.getLogger(__name__)


class GetDownload(LambdaBase):
    """Get download"""

    def handler(self, event: dict[str, Any], context: LambdaContext) -> dict[str, Any]:
        """Get download

        Request: "download_id" and "track_num" path parameters.
        Response: {
            "filenames": <list of track filenames>,
            "image": <signed URL for image>,
            "track": <signed URL for track>,
        }

        Raises TODO."""

        download_id = self.path_parameters["download_id"]
        track_num = int(self.path_parameters["track_num"])

        # TODO: TEST IF THE USER HAS PERMISSION TO LISTEN TO THIS TRACK
        # Get a list of keys (a single list call; assumes fewer than 1000 objects so no pagination is needed)
        prefix = f"{CONSTANTS.PATHS.STREAMING}/{download_id}"
        response = boto3.client("s3").list_objects_v2(Bucket=CONSTANTS.DOWNLOAD.BUCKET, Prefix=prefix)

        # Extract the image and track keys
        image: Filename | None = None
        keys = []
        for obj in response["Contents"]:
            key = obj["Key"]
            if key.endswith(".jpg") or key.endswith(".png"):
                image = key
            elif not key.endswith("/"):
                keys.append(key)
        assert image

        # Sort the keys (tracks are always in order)
        keys.sort()

        # Sign the image and requested track
        track = keys[track_num]
        signed: dict[Filename, PresignedUrl | None] = {image: None, track: None}
        self.sign_downloads(signed)

        # Convert the keys into filenames
        filenames = [key.split("/")[-1] for key in keys]

        return {"filenames": filenames, "image": signed[image], "track": signed[track]}


lambda_handler = GetDownload.lambda_handler()
