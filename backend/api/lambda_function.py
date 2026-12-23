import json
import os
import uuid
from datetime import date
from decimal import Decimal

import boto3
from botocore.exceptions import ClientError
from boto3.dynamodb.types import TypeSerializer


# DynamoDB configuration
REGION = os.environ.get("AWS_REGION", "ap-south-1")
ITEMS_TABLE_NAME = os.environ.get("ITEMS_TABLE", "BorrowLoop-Items")
REQUESTS_TABLE_NAME = os.environ.get("REQUESTS_TABLE", "BorrowLoop-Requests")

dynamodb = boto3.resource("dynamodb", region_name=REGION)
items_table = dynamodb.Table(ITEMS_TABLE_NAME)
requests_table = dynamodb.Table(REQUESTS_TABLE_NAME)

serializer = TypeSerializer()
dynamodb_client = boto3.client("dynamodb", region_name=REGION)


def serialize_values(data):
    return {
        key: serializer.serialize(value)
        for key, value in data.items()
    }


def json_default(value):
    if isinstance(value, Decimal):
        if value % 1 == 0:
            return int(value)
        return float(value)
    raise TypeError(f"Object of type {type(value).__name__} is not JSON serializable")


def make_response(status_code, data):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(data, default=json_default)
    }


def read_request_body(event):
    try:
        body = json.loads(event.get("body") or "{}")
    except (json.JSONDecodeError, TypeError):
        return None

    if not isinstance(body, dict):
        return None

    return body


def scan_all(table):
    """Read every record, including records beyond DynamoDB's first scan page."""
    results = []
    response = table.scan()
    results.extend(response.get("Items", []))

    while "LastEvaluatedKey" in response:
        response = table.scan(
            ExclusiveStartKey=response["LastEvaluatedKey"]
        )
        results.extend(response.get("Items", []))

    return results


def lambda_handler(event, context):

    method = event.get("httpMethod", "")
    path = event.get("path") or event.get("rawPath", "")

    # GET /items: Retrieve all item listings.
    if method == "GET" and path == "/items":
        items = scan_all(items_table)

        return make_response(200, {
            "message": "Items retrieved successfully",
            "items": items
        })

    # POST /items: Create a new item listing.
    if method == "POST" and path == "/items":

        item_data = read_request_body(event)

        if item_data is None:
            return make_response(400, {
                "message": "Invalid JSON request body"
            })

        required_fields = ["name", "category", "description"]

        for field in required_fields:
            if not isinstance(item_data.get(field), str) or not item_data[field].strip():
                return make_response(400, {
                    "message": f"Missing or invalid field: {field}"
                })

        new_item = {
            "itemId": str(uuid.uuid4()),
            "name": item_data["name"].strip(),
            "category": item_data["category"].strip(),
            "owner": "Demo Owner",
            "description": item_data["description"].strip(),
            "available": True
        }

        items_table.put_item(Item=new_item)

        return make_response(201, {
            "message": "Item created successfully",
            "item": new_item
        })

    # POST /requests: Create a borrowing request.
    if method == "POST" and path == "/requests":

        request_data = read_request_body(event)

        if request_data is None:
            return make_response(400, {
                "message": "Invalid JSON request body"
            })

        item_id = request_data.get("itemId")
        due_date = request_data.get("dueDate")

        if not isinstance(item_id, str) or not item_id.strip():
            return make_response(400, {
                "message": "A valid itemId is required"
            })

        if not isinstance(due_date, str):
            return make_response(400, {
                "message": "A dueDate is required in YYYY-MM-DD format"
            })

        try:
            parsed_due_date = date.fromisoformat(due_date)
        except ValueError:
            return make_response(400, {
                "message": "Invalid due date. Use YYYY-MM-DD format."
            })

        if parsed_due_date <= date.today():
            return make_response(400, {
                "message": "Due date must be in the future"
            })

        item_response = items_table.get_item(
            Key={"itemId": item_id.strip()}
        )
        requested_item = item_response.get("Item")

        if requested_item is None:
            return make_response(404, {
                "message": "Item not found"
            })

        if not requested_item.get("available", False):
            return make_response(409, {
                "message": "This item is not available"
            })

        new_request = {
            "requestId": str(uuid.uuid4()),
            "itemId": requested_item["itemId"],
            "itemName": requested_item["name"],
            "borrower": "Demo Borrower",
            "owner": requested_item["owner"],
            "dueDate": due_date,
            "status": "PENDING"
        }

        # Create the request only if the item is still available.
        try:
            dynamodb_client.transact_write_items(
                TransactItems=[
                    {
                        "ConditionCheck": {
                            "TableName": ITEMS_TABLE_NAME,
                            "Key": serialize_values({
                                "itemId": requested_item["itemId"]
                            }),
                            "ConditionExpression": "#available = :true",
                            "ExpressionAttributeNames": {
                                "#available": "available"
                            },
                            "ExpressionAttributeValues": serialize_values({
                                ":true": True
                            })
                        }
                    },
                    {
                        "Put": {
                            "TableName": REQUESTS_TABLE_NAME,
                            "Item": serialize_values(new_request),
                            "ConditionExpression": "attribute_not_exists(#requestId)",
                            "ExpressionAttributeNames": {
                                "#requestId": "requestId"
                            }
                        }
                    }
                ]
            )
        except ClientError as error:
            if error.response["Error"]["Code"] == "TransactionCanceledException":
                return make_response(409, {
                    "message": "This item is no longer available"
                })
            raise

        return make_response(201, {
            "message": "Borrowing request created successfully",
            "request": new_request
        })

    # GET /requests: Retrieve all borrowing requests.
    if method == "GET" and path == "/requests":
        requests = scan_all(requests_table)

        return make_response(200, {
            "message": "Borrowing requests retrieved successfully",
            "requests": requests
        })

    # PATCH /requests/{requestId}/decision:
    # Owner approves or rejects a borrowing request.
    if (
        method == "PATCH"
        and path.startswith("/requests/")
        and path.endswith("/decision")
    ):

        path_parts = path.strip("/").split("/")

        if len(path_parts) != 3 or not path_parts[1]:
            return make_response(400, {
                "message": "Invalid request path"
            })

        request_id = path_parts[1]

        decision_data = read_request_body(event)

        if decision_data is None:
            return make_response(400, {
                "message": "Invalid JSON request body"
            })

        decision = decision_data.get("decision")

        if decision not in ["APPROVED", "REJECTED"]:
            return make_response(400, {
                "message": "Decision must be APPROVED or REJECTED"
            })

        request_response = requests_table.get_item(
            Key={"requestId": request_id}
        )
        target_request = request_response.get("Item")

        if target_request is None:
            return make_response(404, {
                "message": "Borrowing request not found"
            })

        if target_request.get("status") != "PENDING":
            return make_response(409, {
                "message": "This request has already been processed"
            })

        item_response = items_table.get_item(
            Key={"itemId": target_request["itemId"]}
        )
        target_item = item_response.get("Item")

        if target_item is None:
            return make_response(404, {
                "message": "Associated item not found"
            })

        # Prepare an atomic update of the request and item.
        transaction = [
            {
                "Update": {
                    "TableName": REQUESTS_TABLE_NAME,
                    "Key": serialize_values({
                        "requestId": request_id
                    }),
                    "UpdateExpression": "SET #status = :decision",
                    "ConditionExpression": "#status = :pending",
                    "ExpressionAttributeNames": {
                        "#status": "status"
                    },
                    "ExpressionAttributeValues": serialize_values({
                        ":decision": decision,
                        ":pending": "PENDING"
                    })
                }
            }
        ]

        if decision == "APPROVED":
            if not target_item.get("available", False):
                return make_response(409, {
                    "message": "This item is no longer available"
                })

            transaction.append({
                "Update": {
                    "TableName": ITEMS_TABLE_NAME,
                    "Key": serialize_values({
                        "itemId": target_item["itemId"]
                    }),
                    "UpdateExpression": "SET #available = :false",
                    "ConditionExpression": "#available = :true",
                    "ExpressionAttributeNames": {
                        "#available": "available"
                    },
                    "ExpressionAttributeValues": serialize_values({
                        ":false": False,
                        ":true": True
                    })
                }
            })

        try:
            dynamodb_client.transact_write_items(
                TransactItems=transaction
            )
        except ClientError as error:
            if error.response["Error"]["Code"] == "TransactionCanceledException":
                return make_response(409, {
                    "message": "The request or item has already been updated. Please refresh and try again."
                })
            raise

        target_request["status"] = decision

        if decision == "APPROVED":
            target_item["available"] = False

        return make_response(200, {
            "message": f"Borrowing request {decision.lower()} successfully",
            "request": target_request,
            "item": target_item
        })

    # Handle unsupported routes.
    return make_response(404, {
        "message": "Route not found"
    })
