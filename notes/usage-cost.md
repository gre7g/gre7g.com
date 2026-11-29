```python
>>> import boto3
>>> boto3.client("ce").get_cost_and_usage(
    TimePeriod={"Start":"2026-11-01", "End":"2026-11-29"},
    Granularity="MONTHLY",
    Metrics=["UnblendedCost"],
)
{"ResultsByTime": [{"TimePeriod": {"Start": "2026-11-01", "End": "2026-11-29"},
                    "Total": {"UnblendedCost": {"Amount": "16.1501580312",
                                                "Unit": "USD"}},
                    "Groups": [],
                    "Estimated": True}],
 "DimensionValueAttributes": [],
 "ResponseMetadata": {"RequestId": "44b11db8-3bd1-4735-8616-e5b55ea90e12",
                      "HTTPStatusCode": 200,
                      "HTTPHeaders": {"date": "Sun, 29 Nov 2026 11:17:08 GMT",
                                      "content-type": "application/x-amz-json-1.1",
                                      "content-length": "201",
                                      "connection": "keep-alive",
                                      "x-amzn-requestid": "44b11db8-3bd1-4735-8616-e5b55ea90e12",
                                      "cache-control": "no-cache"},
                      "RetryAttempts": 0}}
```
