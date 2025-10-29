# Dashboard API Testing Guide

## Overview
The dashboard API endpoint `GET /api/dashboard/:ngoId` now includes all requested features:
- ✅ organizationInfo
- ✅ menu (static)
- ✅ overview (activeOpportunities, applications, activeVolunteers, pendingApplications)
- ✅ recentApplications
- ✅ quickActions (newly added)

## API Endpoint
```
GET /api/dashboard/:ngoId
```

## Response Structure
```json
{
  "success": true,
  "message": "Dashboard data retrieved successfully",
  "data": {
    "organizationInfo": {
      "organization_name": "Green Earth Foundation",
      "organization_description": "Environmental conservation NGO",
      "website_url": "https://greenearth.org"
    },
    "menu": [
      { "label": "Dashboard", "path": "/dashboard" },
      { "label": "Opportunities", "path": "/opportunities" },
      { "label": "Applications", "path": "/applications" },
      { "label": "Messages", "path": "/messages" }
    ],
    "overview": {
      "activeOpportunities": 3,
      "applications": 12,
      "activeVolunteers": 8,
      "pendingApplications": 4
    },
    "recentApplications": [
      {
        "_id": "application_id",
        "volunteer": {
          "name": "John Doe",
          "bio": "Environmental enthusiast"
        },
        "opportunity": {
          "title": "Beach Cleanup Drive"
        },
        "status": "pending",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "quickActions": [
      {
        "label": "Create Opportunity",
        "method": "POST",
        "endpoint": "/api/opportunities"
      },
      {
        "label": "View Messages",
        "method": "GET",
        "endpoint": "/api/messages/:ngoId"
      }
    ]
  }
}
```

## Testing Steps

### Step 1: Create Test NGO (if not already done)
```json
POST /api/users/register
Content-Type: application/json

{
  "name": "Green Earth Foundation",
  "email": "admin@greenearth.org",
  "password": "SecurePass123!",
  "role": "ngo",
  "organizationName": "Green Earth Foundation",
  "organizationDescription": "Environmental conservation NGO working towards a sustainable future",
  "website": "https://greenearth.org"
}
```

### Step 2: Login NGO
```json
POST /api/users/login
Content-Type: application/json

{
  "email": "admin@greenearth.org",
  "password": "SecurePass123!"
}
```
**Save the JWT token and ngoId from response!**

### Step 3: Create Test Volunteers
```json
POST /api/users/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "role": "volunteer",
  "bio": "Environmental enthusiast passionate about conservation"
}
```

```json
POST /api/users/register
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "SecurePass123!",
  "role": "volunteer",
  "bio": "Community volunteer with 5 years experience"
}
```

### Step 4: Create Test Opportunities
```json
POST /api/opportunities
Authorization: Bearer YOUR_NGO_JWT_TOKEN
Content-Type: application/json

{
  "title": "Beach Cleanup Drive",
  "description": "Join us for a community beach cleanup event",
  "location": "Santa Monica Beach",
  "required_skills": ["teamwork", "physical fitness"],
  "time_commitment": "4 hours",
  "status": "open"
}
```

```json
POST /api/opportunities
Authorization: Bearer YOUR_NGO_JWT_TOKEN
Content-Type: application/json

{
  "title": "Tree Planting Initiative",
  "description": "Help us plant 1000 trees in the city park",
  "location": "Central Park",
  "required_skills": ["gardening", "teamwork"],
  "time_commitment": "6 hours",
  "status": "open"
}
```

### Step 5: Create Test Applications
First, login as volunteers and get their JWT tokens:

```json
POST /api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

Then create applications using volunteer tokens:

```json
POST /api/applications
Authorization: Bearer VOLUNTEER_JWT_TOKEN
Content-Type: application/json

{
  "opportunity_id": "OPPORTUNITY_ID_1",
  "motivation": "I'm passionate about environmental conservation and want to make a difference"
}
```

### Step 6: Update Some Applications to "accepted"
```json
PUT /api/applications/APPLICATION_ID
Authorization: Bearer YOUR_NGO_JWT_TOKEN
Content-Type: application/json

{
  "status": "accepted"
}
```

### Step 7: Test Dashboard API
```json
GET /api/dashboard/YOUR_NGO_ID
Authorization: Bearer YOUR_NGO_JWT_TOKEN
```

## Expected Results

### Overview Metrics:
- **activeOpportunities**: Count of opportunities with status = "open"
- **applications**: Total count of all applications to NGO's opportunities
- **activeVolunteers**: Unique count of volunteers with "accepted" applications
- **pendingApplications**: Count of applications with status = "pending"

### Recent Applications:
- Last 5 applications to NGO's opportunities
- Includes volunteer name and bio
- Includes opportunity title
- Shows application status and creation date

### Quick Actions (NEW):
- **Create Opportunity**: POST /api/opportunities
- **View Messages**: GET /api/messages/:ngoId

## Quick Test URLs (Replace with your actual IDs):
```
GET http://localhost:5000/api/dashboard/YOUR_NGO_ID
Authorization: Bearer YOUR_JWT_TOKEN
```

## Troubleshooting

### Common Issues:
1. **401 Unauthorized**: Check JWT token is included in Authorization header
2. **404 NGO not found**: Verify ngoId exists and has role = "ngo"
3. **Empty metrics**: Ensure test data exists (opportunities, applications)

### Debug Steps:
1. Verify NGO exists: `GET /api/users/YOUR_NGO_ID`
2. Check opportunities: `GET /api/opportunities?ngo_id=YOUR_NGO_ID`
3. Check applications: `GET /api/applications`

## Testing Checklist:
- [ ] organizationInfo returns NGO details
- [ ] menu returns 4 static menu items
- [ ] overview.activeOpportunities matches open opportunities count
- [ ] overview.applications matches total applications count
- [ ] overview.activeVolunteers matches distinct accepted volunteers
- [ ] overview.pendingApplications matches pending applications count
- [ ] recentApplications returns populated data
- [ ] quickActions returns 2 action items with correct endpoints

The dashboard API is now complete with all requested features including the quickActions!