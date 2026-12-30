"""
Make a snapshot of the product catalog and save it in S3.

DynamoDBEvent on ProductsTable.StreamArn. Update the public product catalog; no authentication required.

REQUIRES: ProductsRead, WebRW
"""

from aws_lambda_powertools import Logger
from aws_lambda_powertools.utilities.typing import LambdaContext
import boto3
import json
import logging
import os
from typing import Any
from uuid import uuid4

from constants import CONSTANTS
from database import Product
from lambda_base import LambdaBase

# Constants:
LOG = Logger(__name__) if os.getenv(CONSTANTS.ENV_VAR_NAMES.AWS_FUNC) else logging.getLogger(__name__)


class SnapshotProducts(LambdaBase):
    """Make a snapshot of the product catalog and save it in S3."""

    def handler(self, event: dict[str, Any], context: LambdaContext) -> dict[str, Any]:
        """Make a snapshot of the product catalog and save it in S3.

        Request: no inputs.
        Response: None
        Writes {"products": [<client product dict>, ...]} for every row in the products table into S3 under:
        <WEB_FILE_STORAGE>/product_cache.json"""
        assert self.products_table

        # Full table scan. The catalog is small, so a single (unpaginated) scan is expected to return everything.
        response = self.products_table.scan()
        products = [Product.from_dict(product).to_client_dict() for product in response["Items"]]

        # Write the product catalog to S3 and set metadata so that clients must revalidate instead of blindly using a
        # locally cached version.
        boto3.client("s3").put_object(
            Bucket=os.getenv(CONSTANTS.ENV_VAR_NAMES.WEB_FILE_STORAGE),
            Key="product_cache.json",
            Body=json.dumps({"products": products}),
            ContentType="application/json",
            CacheControl="no-cache, must-revalidate",
        )

        # Invalidate any previous version cached in CloudFront
        boto3.client("cloudfront").create_invalidation(
            DistributionId=os.getenv(CONSTANTS.ENV_VAR_NAMES.WEB_DISTRIBUTION_ID),
            InvalidationBatch={
                "Paths": {"Quantity": 1, "Items": ["/product_cache.json"]},
                "CallerReference": str(uuid4()),
            },
        )

        return {}


lambda_handler = SnapshotProducts.lambda_handler()
