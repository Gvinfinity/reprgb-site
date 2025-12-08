# API Documentation

## Overview

This document describes the REST API endpoints required for the RGB Monitoring System.

## Base URL

```
http://localhost:3001/api
```

## Authentication

Currently, no authentication is required. Future implementations should add JWT or OAuth2.

---

## People Management API

### Get All People

**Endpoint:** `GET /persons`

**Description:** Retrieves all people from the database.

**Response:**
```json
[
  {
    "id": "1",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+1 (555) 123-4567",
    "department": "Engineering",
    "createdAt": "2025-01-01T10:00:00Z",
    "updatedAt": "2025-01-01T10:00:00Z"
  }
]
```

---

### Get Person by ID

**Endpoint:** `GET /persons/:id`

**Description:** Retrieves a specific person by their ID.

**Parameters:**
- `id` (path parameter) - The person's unique identifier

**Response:**
```json
{
  "id": "1",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phone": "+1 (555) 123-4567",
  "department": "Engineering",
  "createdAt": "2025-01-01T10:00:00Z",
  "updatedAt": "2025-01-01T10:00:00Z"
}
```

---

### Create Person

**Endpoint:** `POST /persons`

**Description:** Creates a new person record.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phone": "+1 (555) 123-4567",
  "department": "Engineering"
}
```

**Required Fields:**
- `name` (string)
- `email` (string, valid email format)

**Optional Fields:**
- `phone` (string)
- `department` (string)

**Response:**
```json
{
  "id": "1",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phone": "+1 (555) 123-4567",
  "department": "Engineering",
  "createdAt": "2025-01-01T10:00:00Z",
  "updatedAt": "2025-01-01T10:00:00Z"
}
```

---

### Update Person

**Endpoint:** `PUT /persons/:id`

**Description:** Updates an existing person record.

**Parameters:**
- `id` (path parameter) - The person's unique identifier

**Request Body:**
```json
{
  "name": "John Updated",
  "email": "john.updated@example.com",
  "phone": "+1 (555) 999-9999",
  "department": "Management"
}
```

**Response:**
```json
{
  "id": "1",
  "name": "John Updated",
  "email": "john.updated@example.com",
  "phone": "+1 (555) 999-9999",
  "department": "Management",
  "createdAt": "2025-01-01T10:00:00Z",
  "updatedAt": "2025-01-07T15:30:00Z"
}
```

---

### Delete Person

**Endpoint:** `DELETE /persons/:id`

**Description:** Deletes a person record.

**Parameters:**
- `id` (path parameter) - The person's unique identifier

**Response:**
```json
{
  "message": "Person deleted successfully"
}
```

---

### Search People

**Endpoint:** `GET /persons/search`

**Description:** Searches for people by name, email, or department.

**Query Parameters:**
- `q` (string) - Search query

**Example:**
```
GET /persons/search?q=john
```

**Response:**
```json
[
  {
    "id": "1",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+1 (555) 123-4567",
    "department": "Engineering",
    "createdAt": "2025-01-01T10:00:00Z",
    "updatedAt": "2025-01-01T10:00:00Z"
  }
]
```

---

## Camera Management API

### Get All Cameras

**Endpoint:** `GET /cameras`

**Description:** Retrieves all camera devices.

**Response:**
```json
[
  {
    "id": "1",
    "name": "Front Entrance",
    "streamUrl": "http://camera-server/stream/1",
    "status": "online",
    "location": "Building A - Main Entrance",
    "lastUpdate": "2025-01-07T10:00:00Z"
  }
]
```

**Status Values:**
- `online` - Camera is operational
- `offline` - Camera is not responding
- `error` - Camera has an error condition

---

### Get Camera by ID

**Endpoint:** `GET /cameras/:id`

**Description:** Retrieves a specific camera by its ID.

**Parameters:**
- `id` (path parameter) - The camera's unique identifier

**Response:**
```json
{
  "id": "1",
  "name": "Front Entrance",
  "streamUrl": "http://camera-server/stream/1",
  "status": "online",
  "location": "Building A - Main Entrance",
  "lastUpdate": "2025-01-07T10:00:00Z"
}
```

---

### Get Camera Stream

**Endpoint:** `GET /cameras/:id/stream`

**Description:** Retrieves the streaming URL and metadata for a specific camera.

**Parameters:**
- `id` (path parameter) - The camera's unique identifier

**Response:**
```json
{
  "id": "1",
  "url": "http://camera-server/stream/1",
  "isLive": true
}
```

---

### Update Camera Status

**Endpoint:** `PATCH /cameras/:id/status`

**Description:** Updates the status of a camera.

**Parameters:**
- `id` (path parameter) - The camera's unique identifier

**Request Body:**
```json
{
  "status": "offline"
}
```

**Response:**
```json
{
  "id": "1",
  "name": "Front Entrance",
  "streamUrl": "http://camera-server/stream/1",
  "status": "offline",
  "location": "Building A - Main Entrance",
  "lastUpdate": "2025-01-07T10:00:00Z"
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Bad Request",
  "message": "Invalid input data",
  "details": ["Email format is invalid"]
}
```

### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

---

## Implementation Notes

### CORS Configuration

The backend API should allow CORS for the frontend origin:

```javascript
// Example for Express.js
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

### Database Schema

**People Table:**
```sql
CREATE TABLE persons (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Cameras Table:**
```sql
CREATE TABLE cameras (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  stream_url VARCHAR(500) NOT NULL,
  status ENUM('online', 'offline', 'error') DEFAULT 'offline',
  location VARCHAR(255),
  last_update TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## Testing the API

You can use tools like:
- **Postman** - GUI-based API testing
- **curl** - Command-line testing
- **Thunder Client** - VS Code extension

### Example curl Commands

**Create a person:**
```bash
curl -X POST http://localhost:3001/api/persons \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+1 555-0000",
    "department": "Testing"
  }'
```

**Get all people:**
```bash
curl http://localhost:3001/api/persons
```

**Get all cameras:**
```bash
curl http://localhost:3001/api/cameras
```
