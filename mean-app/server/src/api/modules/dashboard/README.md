# Dashboard Module

## Overview
The Dashboard module provides NGO dashboard functionality with organization info, statistics, and recent activity data.

## Structure
```
dashboard/
├── dashboard.controller.ts  → Route handlers
├── dashboard.service.ts     → Business logic
├── dashboard.routes.ts      → Express routes
└── README.md               → Documentation
```

## API Endpoint

### GET /api/dashboard/:ngoId
**Purpose**: Get comprehensive dashboard data for an NGO
**Parameters**: 
- `ngoId` (URL parameter) - MongoDB ObjectId of the NGO

**Response Structure**:
```json
{
  "success": true,
  "message": "Dashboard data retrieved successfully",
  "data": {
    "organizationInfo": {
      "organization_name": "Education for All",
      "organization_description": "Providing quality education...",
      "website_url": "https://educationforall.org"
    },
    "menu": [
      { "label": "Dashboard", "path": "/dashboard" },
      { "label": "Opportunities", "path": "/opportunities" },
      { "label": "Applications", "path": "/applications" },
      { "label": "Messages", "path": "/messages" }
    ],
    "overview": {
      "activeOpportunities": 5,
      "applications": 23,
      "activeVolunteers": 12,
      "pendingApplications": 8
    },
    "recentApplications": [
      {
        "_id": "67456def789abc123",
        "volunteer": {
          "name": "John Doe",
          "bio": "Passionate educator"
        },
        "opportunity": {
          "title": "Math Tutor Needed"
        },
        "status": "pending",
        "createdAt": "2025-09-26T..."
      }
    ]
  }
}
```

## Data Sources
- **Organization Info**: User model (where role = "ngo")
- **Overview Statistics**: 
  - Active Opportunities: Opportunity model (status = "open")
  - Applications: Application model (linked to NGO's opportunities)
  - Active Volunteers: Application model (status = "accepted", distinct volunteers)
  - Pending Applications: Application model (status = "pending")
- **Recent Applications**: Latest 5 applications with populated volunteer and opportunity data

## Usage Example

```bash
GET http://localhost:5000/api/dashboard/67123abc456def789
```

## Error Responses
- `400`: Invalid NGO ID format
- `404`: NGO not found
- `500`: Internal server error

## Dependencies
- User model (for organization info)
- Opportunity model (for opportunity data)
- Application model (for application statistics)
- Mongoose (for database operations)