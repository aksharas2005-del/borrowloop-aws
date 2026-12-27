# BorrowLoop
## Serverless Community Item Lending and Borrowing Platform

### Project Overview

BorrowLoop is a serverless web application that helps community members share and borrow useful items. Users can list items they own, explore available listings, and submit borrowing requests.

### Problem Statement

People often purchase items that they only need temporarily, while useful items owned by others remain unused. BorrowLoop provides a shared platform for connecting item owners with people who need to borrow those items.

### Project Objectives

- Provide a platform for listing and browsing items.
- Allow authenticated users to submit borrowing requests.
- Enable item owners to approve or reject requests.
- Store application information in a cloud database.
- Provide secure user authentication.
- Demonstrate a serverless cloud application architecture.

### Implemented Features

- User registration and authentication through Amazon Cognito.
- Login and logout functionality.
- Browse available items.
- Search and filter item listings.
- Create item listings.
- Submit borrowing requests with return dates.
- Owner dashboard for managing requests.
- Approve or reject borrowing requests.
- Display borrower and owner names.
- Track request decisions and item availability.

### AWS Services Verified in the Deployed Application

- Amazon API Gateway – HTTP API endpoints.
- AWS Lambda – backend application logic.
- Amazon DynamoDB – item and borrowing request storage.
- Amazon Cognito – user authentication and identity.
- AWS IAM – permissions for AWS service access.
- Amazon CloudWatch – Lambda execution logs.

### API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /items | Retrieve item listings |
| POST | /items | Create an item listing |
| GET | /requests | Retrieve borrowing requests |
| POST | /requests | Submit a borrowing request |
| PATCH | /requests/{requestId}/decision | Approve or reject a request |

### Technologies

- Python
- HTML
- CSS
- JavaScript
- AWS
- Git and GitHub

### Deployment Region

Asia Pacific (Mumbai) – ap-south-1

### Current Implementation Notes

The application uses Amazon Cognito for authentication. The backend retrieves user display names from Cognito when processing borrowing request information.

The GET /requests operation refreshes borrower and owner display names in its response without rewriting the existing DynamoDB records.

Pickup confirmation, automated overdue processing and email notifications are not included as verified completed features in this document.

### Project Status

Core application functionality, authentication, API integration, database storage and borrowing request management have been implemented and tested.

### Author

Akshara S.
