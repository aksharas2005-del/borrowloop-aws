
import json
import uuid
from datetime import date


# Temporary item data for local testing.
# Later, DynamoDB will store this permanently.

sample_items = [
    {
        "itemId": "ITEM001",
        "name": "Scientific Calculator",
        "category": "Study",
        "owner": "Demo Owner",
        "description": "Scientific calculator for college students.",
        "available": True
    },
    {
        "itemId": "ITEM002",
        "name": "Wireless Headphones",
        "category": "Electronics",
        "owner": "Demo Owner",
        "description": "Wireless headphones for studying.",
        "available": True
    },
    {
        "itemId": "ITEM003",
        "name": "Programming Book",
        "category": "Books",
        "owner": "Demo Owner",
        "description": "A beginner-friendly programming book.",
        "available": True
    }
]


# Temporary borrowing request storage.
sample_requests = []


def make_response(status_code, data):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(data)
    }


def read_request_body(event):
    try:
        body = json.loads(event.get("body") or "{}")
    except (json.JSONDecodeError, TypeError):
        return None

    if not isinstance(body, dict):
        return None

    return body


def lambda_handler(event, context):

    method = event.get("httpMethod", "")
    path = event.get("path", "")

    # GET /items: Retrieve item listings.
    if method == "GET" and path == "/items":
        return make_response(200, {
            "message": "Items retrieved successfully",
            "items": sample_items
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

        sample_items.append(new_item)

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

        # Check whether the due date is valid.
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

        # Find the requested item.
        requested_item = None

        for item in sample_items:
            if item["itemId"] == item_id.strip():
                requested_item = item
                break

        if requested_item is None:
            return make_response(404, {
                "message": "Item not found"
            })

        if not requested_item["available"]:
            return make_response(409, {
                "message": "This item is not available"
            })

        # Create a new borrowing request.
        new_request = {
            "requestId": str(uuid.uuid4()),
            "itemId": requested_item["itemId"],
            "itemName": requested_item["name"],
            "borrower": "Demo Borrower",
            "owner": requested_item["owner"],
            "dueDate": due_date,
            "status": "PENDING"
        }

        sample_requests.append(new_request)

        return make_response(201, {
            "message": "Borrowing request created successfully",
            "request": new_request
        })

    # GET /requests: Retrieve all borrowing requests.
    if method == "GET" and path == "/requests":

        return make_response(200, {
            "message": "Borrowing requests retrieved successfully",
            "requests": sample_requests
        })

    # Handle unsupported routes.
    return make_response(404, {
        "message": "Route not found"
    })
