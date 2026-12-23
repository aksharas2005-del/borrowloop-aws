# BorrowLoop

## Serverless Community Item Lending and Borrowing Platform

BorrowLoop is a cloud-based web application designed to help people in a small community share and borrow useful items instead of purchasing items they only need temporarily.

## Problem Statement

People often buy products that they use only occasionally. At the same time, useful items owned by others remain unused.

BorrowLoop aims to connect item owners and borrowers through a simple digital platform where people can list items, request to borrow them, and track their returns.

## Main Features

- List items available for borrowing.
- Browse available items.
- Submit borrowing requests with due dates.
- Approve or reject borrowing requests.
- Confirm item pickup.
- Track borrowing and return status.
- Automatically identify overdue borrowings.
- Send email notifications and reminders.
- Monitor application activity and errors.

## AWS Architecture and Services

- AWS Amplify Hosting – frontend hosting.
- Amazon API Gateway – backend API access.
- AWS Lambda – application logic and automation.
- Amazon DynamoDB – application data storage.
- Amazon S3 – item photo storage.
- Amazon EventBridge Scheduler – scheduled overdue checks.
- Amazon SNS – email notifications.
- AWS IAM – permissions and access management.
- Amazon CloudWatch – logs and monitoring.

## Technologies

- Python
- HTML
- CSS
- JavaScript
- Amazon Web Services (AWS)
- Git and GitHub

## Project Region

Asia Pacific (Mumbai) – ap-south-1

## Project Type

Serverless web application with cloud automation.

## Project Status

Initial development and architecture planning.

## Security Note

The initial version is an educational demonstration prototype. Production deployment would require full authentication, authorisation, and additional security controls.

## Author

Akshara S.