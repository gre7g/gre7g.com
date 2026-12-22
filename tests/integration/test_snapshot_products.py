"""Test snapshotting the product catalog"""

import json
import logging
import os

from lib.local.integration_base import NO_CLOUD
from .base_test_classes import BaseTestCase
from src.api.snapshot_products import SnapshotProducts

# Constants:
LOG = logging.getLogger(__name__)


class TestSnapshotProducts(BaseTestCase):
    """Test snapshotting the product catalog"""

    # There's a 10-second delay between the products table being updated and the snapshot being taken, so I'd rather not
    # run this test in the cloud.
    @NO_CLOUD
    def test_happy_path(self):
        """Should return all the products"""
        os.environ["WEB_DISTRIBUTION_ID"] = "some-dist-id"
        import boto3

        # Borrow the products from the cart fixture to seed the products table; the cart itself isn't stored
        products, product_dict = self.cart_data()
        with self.create_records([(self.products_table, product) for product in products.products]):
            # Snapshot has no web API, so we must call it directly
            handler = SnapshotProducts(self.products_table, None, None, None)
            # Not really a GET but pretending it was avoids a CSRF error
            handler({"requestContext": {"http": {"method": "GET"}}}, None)

            try:
                # Should have written the catalog to S3
                response = boto3.client("s3").get_object(Bucket="web", Key="product_cache.json")
                result = json.loads(response["Body"].read())
                assert len(result) == 1
                # The table may hold other products (e.g. a real catalog in the cloud), so check for a superset
                assert len(result["products"]) >= len(product_dict["products"])
                assert all(product in result["products"] for product in product_dict["products"])

                # Should have invalidated the cache
                invalidations = boto3.client("cloudfront").invalidations
                assert len(invalidations) == 1
                assert len(invalidations[0]) == 2
                assert invalidations[0]["DistributionId"] == "some-dist-id"
                batch = invalidations[0]["InvalidationBatch"]
                assert len(batch) == 2
                assert batch["Paths"] == {"Quantity": 1, "Items": ["/product_cache.json"]}
                assert batch["CallerReference"]
            finally:
                boto3.client("cloudfront").invalidations = []
