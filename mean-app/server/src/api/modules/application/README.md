# Applications API Documentation

## Overview
The Applications feature allows volunteers to apply to opportunities posted by NGOs, and enables NGOs to manage these applications.

## Authentication
All application endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

## API Endpoints

### 1. Create Application (Volunteer Only)
**POST** `/api/applications`

**Purpose**: Volunteer applies to an opportunity
**Role Required**: volunteer
**Body**:
```json
{
  "opportunity_id": "67123abc456def789"
}
```

**Success Response (201)**:
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "_id": "67456def789abc123",
    "opportunity_id": {
      "title": "Math Tutor Needed",
      "description": "Help students with math",
      "location": "Boston, MA",
      "duration": "3 months"
    },
    "volunteer_id": {
      "name": "John Doe",
      "email": "john@example.com",
      "skills": "Teaching, Mathematics"
    },
    "status": "pending",
    "createdAt": "2025-09-25T...",
    "updatedAt": "2025-09-25T..."
  }
}
```

**Error Responses**:
- `409`: Already applied to this opportunity
- `404`: Opportunity not found
- `400`: Opportunity is closed

### 2. Get Volunteer's Applications
**GET** `/api/applications/volunteer/:id`

**Purpose**: Get all applications by a specific volunteer
**Role Required**: volunteer (own applications only) or ngo
**URL Example**: `/api/applications/volunteer/67123abc456def789`

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Applications retrieved successfully",
  "data": [
    {
      "_id": "67456def789abc123",
      "opportunity_id": {
        "title": "Reading Tutor",
        "description": "Help children read",
        "status": "open",
        "ngo_id": {
          "name": "Education NGO",
          "organizationName": "Learn Together",
          "email": "contact@learntogether.org"
        }
      },
      "status": "pending",
      "createdAt": "2025-09-25T..."
    }
  ]
}
```

### 3. Get Applications for Opportunity (NGO Only)
**GET** `/api/applications/opportunity/:id`

**Purpose**: NGO views all applications for their opportunity
**Role Required**: ngo (own opportunities only)
**URL Example**: `/api/applications/opportunity/67123abc456def789`

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Applications retrieved successfully",
  "data": [
    {
      "_id": "67456def789abc123",
      "volunteer_id": {
        "name": "Alice Volunteer",
        "email": "alice@example.com",
        "skills": "Teaching, Patience",
        "bio": "Experienced tutor",
        "location": "Boston, MA"
      },
      "status": "pending",
      "createdAt": "2025-09-25T..."
    }
  ]
}
```

### 4. Update Application Status (NGO Only)
**PUT** `/api/applications/:id/status`

**Purpose**: NGO accepts or rejects an application
**Role Required**: ngo (own opportunities only)
**URL Example**: `/api/applications/67456def789abc123/status`

**Body**:
```json
{
  "status": "accepted"
}
```
*Status options: "pending", "accepted", "rejected"*

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Application status updated successfully",
  "data": {
    "_id": "67456def789abc123",
    "opportunity_id": {
      "title": "Math Tutor Needed",
      "description": "Help students with math"
    },
    "volunteer_id": {
      "name": "John Doe",
      "email": "john@example.com",
      "skills": "Teaching, Mathematics"
    },
    "status": "accepted",
    "updatedAt": "2025-09-25T..."
  }
}
```

### 5. Get Application by ID
**GET** `/api/applications/:id`

**Purpose**: Get specific application details
**Role Required**: volunteer (if owns application) or ngo (if owns opportunity)
**URL Example**: `/api/applications/67456def789abc123`

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Application retrieved successfully",
  "data": {
    "_id": "67456def789abc123",
    "opportunity_id": {
      "title": "Math Tutor Needed",
      "description": "Help students with math",
      "location": "Boston, MA",
      "duration": "3 months",
      "ngo_id": "67789ngo123456"
    },
    "volunteer_id": {
      "name": "John Doe",
      "email": "john@example.com",
      "skills": "Teaching, Mathematics",
      "bio": "Passionate educator"
    },
    "status": "pending",
    "createdAt": "2025-09-25T...",
    "updatedAt": "2025-09-25T..."
  }
}
```

## Complete Workflow Examples

### Volunteer Workflow:
1. **Login**: `POST /api/users/login` → Get JWT token
2. **Browse Opportunities**: `GET /api/opportunities`
3. **Apply**: `POST /api/applications` with opportunity_id
4. **Check Status**: `GET /api/applications/volunteer/YOUR_ID`

### NGO Workflow:
1. **Login**: `POST /api/users/login` → Get JWT token
2. **Create Opportunity**: `POST /api/opportunities`
3. **View Applications**: `GET /api/applications/opportunity/OPPORTUNITY_ID`
4. **Accept/Reject**: `PUT /api/applications/APPLICATION_ID/status`

## Error Codes
- `400`: Bad Request (invalid data)
- `401`: Unauthorized (no token)
- `403`: Forbidden (wrong role or not owner)
- `404`: Not Found (resource doesn't exist)
- `409`: Conflict (duplicate application)
- `500`: Internal Server Error

## Security Features
- JWT authentication required for all endpoints
- Role-based access control (volunteer vs NGO)
- Ownership verification (volunteers can only see their applications, NGOs can only manage their opportunities)
- Duplicate application prevention
- Input validation and sanitization