# BorrowLoop

## Serverless Community Item Lending and Borrowing Platform

BorrowLoop is a serverless web application that helps members of a community share and borrow useful items. Item owners can list items, borrowers can submit requests, and owners can approve or reject those requests.

## Problem Statement

People often purchase items they only need temporarily, while useful items owned by others remain unused. BorrowLoop provides a digital platform to make community item sharing easier to manage.

## Main Features

- User registration, login and logout.
- Browse and search available items.
- List items for borrowing.
- Submit borrowing requests with return dates.
- View borrowing requests.
- Approve or reject requests as an item owner.
- Track request status and item availability.
- Display borrower and owner information.

## AWS Architecture and Services

The application uses the following AWS services:

- **Amazon Cognito** - User registration and authentication.
- **Amazon API Gateway** - HTTP API endpoints.
- **AWS Lambda** - Serverless backend application logic.
- **Amazon DynamoDB** - Stores item listings and borrowing requests.
- **AWS IAM** - Manages permissions for the Lambda execution role.
- **Amazon CloudWatch** - Lambda logs and application monitoring.

## Architecture Flow

1. Users access the BorrowLoop frontend through a web browser.
2. Amazon Cognito handles user authentication.
3. The frontend communicates with Amazon API Gateway.
4. API Gateway invokes the AWS Lambda function.
5. Lambda processes application requests and interacts with DynamoDB.
6. CloudWatch collects Lambda execution logs.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/items` | Retrieve item listings |
| POST | `/items` | Create an item listing |
| GET | `/requests` | Retrieve borrowing requests |
| POST | `/requests` | Submit a borrowing request |
| PATCH | `/requests/{requestId}/decision` | Approve or reject a request |

## Technologies Used

- Python
- JavaScript
- HTML
- CSS
- Amazon Web Services (AWS)
- Git and GitHub

## Project Region

Asia Pacific (Mumbai) - `ap-south-1`

## Project Type

Serverless web application.

## Project Status

Core application development and testing completed. The application includes authentication, item management and borrowing request workflows.

## Scope Limitations

The current version does not include automated overdue processing, email notifications or pickup and return confirmation workflows. These are possible future enhancements.

The project is an educational portfolio prototype and would require additional security, deployment and operational improvements before production use.

## Author

Akshara S.
