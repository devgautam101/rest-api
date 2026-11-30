# API Documentation

## Overview

This API provides endpoints for managing student data. The following sections detail each endpoint's purpose, request method, URL, parameters, and expected responses.

## Endpoints

### 1. Get All Students

- **Purpose**: Retrieve a list of all students.
- **Method**: GET
- **URL**: `/api/stud`
- **Parameters**: None
- **Response**:
  - **Success**: HTTP 200 OK
    ```json
    {
      "success": true,
      "message": "no data to show",
      "body": [
        {
          "sid": 1,
          "sname": "John Doe",
          "semail": "john.doe@example.com",
          "sregid": "12345"
        },
        ...
      ]
    }
    ```
  - **Failure**: HTTP 500 Internal Server Error
    ```json
    {
      "success": false,
      "message": "allstud func error",
      "body": null
    }
    ```

### 2. Get Student by ID

- **Purpose**: Retrieve a student by their unique identifier.
- **Method**: GET
- **URL**: `/api/stud/:id`
- **Parameters**:
  - `id` (path parameter): The unique identifier of the student.
- **Response**:
  - **Success**: HTTP 200 OK
    ```json
    {
      "success": true,
      "message": "no data to show",
      "body": [
        {
          "sid": 1,
          "sname": "John Doe",
          "semail": "john.doe@example.com",
          "sregid": "12345"
        }
      ]
    }
    ```
  - **Failure**: HTTP 404 Not Found
    ```json
    {
      "success": false,
      "message": "student not found",
      "body": null
    }
    ```

### 3. Create Student

- **Purpose**: Add a new student to the database.
- **Method**: POST
- **URL**: `/api/stud/create`
- **Parameters**:
  - `sname` (request body): The name of the student.
  - `semail` (request body): The email address of the student.
  - `sregid` (request body): The registration ID of the student.
- **Response**:
  - **Success**: HTTP 201 Created
    ```json
    {
      "success": true,
      "message": "student created successfully",
      "body": null
    }
    ```
  - **Failure**: HTTP 400 Bad Request
    ```json
    {
      "success": false,
      "message": "invalid request",
      "body": null
    }
    ```

### 4. Delete Student by ID

- **Purpose**: Remove a student from the database.
- **Method**: DELETE
- **URL**: `/api/stud/:id`
- **Parameters**:
  - `id` (path parameter): The unique identifier of the student.
- **Response**:
  - **Success**: HTTP 204 No Content
    ```json
    {
      "success": true,
      "message": "student deleted successfully",
      "body": null
    }
    ```
  - **Failure**: HTTP 404 Not Found
    ```json
    {
      "success": false,
      "message": "student not found",
      "body": null
    }
    ```

### 5. Update Student by ID

- **Purpose**: Update an existing student's information.
- **Method**: PUT
- **URL**: `/api/stud/:id`
- **Parameters**:
  - `id` (path parameter): The unique identifier of the student.
  - `sname` (request body): The new name of the student.
  - `semail` (request body): The new email address of the student.
  - `sregid` (request body): The new registration ID of the student.
- **Response**:
  - **Success**: HTTP 200 OK
    ```json
    {
      "success": true,
      "message": "student updated successfully",
      "body": null
    }
    ```
  - **Failure**: HTTP 400 Bad Request
    ```json
    {
      "success": false,
      "message": "invalid request",
      "body": null
    }
    ```

## Configuration

The server is configured using environment variables. The following environment variables are required:

- `PORT`: The port on which the server will listen.
- `HOST`: The host address of the server.
- `DB_HOST`: The hostname of the database server.
- `DB_NAME`: The name of the database.
- `DB_USER`: The username for accessing the database.
- `DB_PORT`: The port number of the database server.
- `DB_PASS`: The password for accessing the database.
- `JWT_SECRET`: The secret key used for JWT authentication.

## Running the Server

To run the server, execute the following command:

