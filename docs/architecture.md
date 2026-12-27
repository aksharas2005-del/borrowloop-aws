# BorrowLoop – System Architecture

## Architecture Overview

BorrowLoop uses a serverless architecture hosted on AWS.

## Application Flow

1. Users open the BorrowLoop web application in their browser.
2. Amazon Cognito handles registration, login and authentication.
3. The frontend sends requests to Amazon API Gateway.
4. API Gateway invokes the AWS Lambda backend.
5. Lambda processes requests and reads or writes data in Amazon DynamoDB.
6. Lambda retrieves user display names from Amazon Cognito when required.
7. Amazon CloudWatch stores Lambda execution logs.

## Main Components

- Frontend: HTML, CSS and JavaScript.
- Authentication: Amazon Cognito.
- API: Amazon API Gateway HTTP API.
- Backend: AWS Lambda using Python.
- Database: Amazon DynamoDB.
- Monitoring: Amazon CloudWatch.
- Permissions: AWS IAM.

## Deployment Region

Asia Pacific (Mumbai) – ap-south-1

## Architecture Type

Serverless cloud application.
