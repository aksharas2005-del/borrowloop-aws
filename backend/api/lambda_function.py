
import json
import uuid


# Temporary sample data for local testing.
# Later, DynamoDB will store these items permanently.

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


def lambda_handler(event, context):

    # Identify the HTTP method and requested path.
    method = event.get("httpMethod", "")
    path = event.get("path", "")

    # GET /items: Retrieve all available item listings.
    if method == "GET" and path == "/items":

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json"
            },
            "body": json.dumps({
                "message": "Items retrieved successfully",
                "items": sample_items
            })
        }

    # POST /items: Create a new item listing.
    if method == "POST" and path == "/items":

        # Read the information sent by the website.
        try:
            item_data = json.loads(event.get("body") or "{}")
        except (json.JSONDecodeError, TypeError):
            return {
                "statusCode": 400,
                "headers": {
                    "Content-Type": "application/json"
                },
                "body": json.dumps({
                    "message": "Invalid JSON request body"
                })
            }

        # Check that all required fields are present.
        required_fields = ["name", "category", "description"]

        for field in required_fields:
            if not isinstance(item_data.get(field), str) or not item_data[field].strip():
                return {
                    "statusCode": 400,
                    "headers": {
                        "Content-Type": "application/json"
                    },
                    "body": json.dumps({
                        "message": f"Missing or invalid field: {field}"
                    })
                }

        # Create the new item.
        new_item = {
            "itemId": str(uuid.uuid4()),
            "name": item_data["name"].strip(),
            "category": item_data["category"].strip(),
            "owner": "Demo Owner",
            "description": item_data["description"].strip(),
            "available": True
        }

        # Add the item to our temporary list.
        sample_items.append(new_item)

        return {
            "statusCode": 201,
            "headers": {
                "Content-Type": "application/json"
            },
            "body": json.dumps({
                "message": "Item created successfully",
                "item": new_item
            })
        }

    # Return an error for unsupported routes.
    return {
        "statusCode": 404,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps({
            "message": "Route not found"
        })
    }
