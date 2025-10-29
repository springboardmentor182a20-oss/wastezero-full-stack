# Volunteer Dashboard API Testing Guide

## Overview
The volunteer dashboard API endpoint `GET /api/volunteer/dashboard/:volunteerId` provides all requested features:
- ✅ volunteerInfo (name, role, skills, activity)
- ✅ menu (static navigation)
- ✅ findOpportunities (CTA for browsing opportunities)
- ✅ opportunities (last 5 open opportunities)

## API Endpoint
```
GET /api/volunteer/dashboard/:volunteerId
Authorization: Bearer JWT_TOKEN
```

## Response Structure
```json
{
  "success": true,
  "message": "Volunteer dashboard data retrieved successfully",
  "data": {
    "volunteerInfo": {
      "name": "John Doe",
      "role": "volunteer",
      "skills": ["teamwork", "communication", "leadership"],
      "activity": "weekends available"
    },
    "menu": [
      { "label": "Dashboard", "path": "/dashboard" },
      { "label": "Opportunities", "path": "/opportunities" },
      { "label": "Messages", "path": "/messages" }
    ],
    "findOpportunities": {
      "ctaLabel": "Browse All Opportunities",
      "action": "/api/opportunities"
    },
    "opportunities": [
      {
        "id": "opportunity_id_1",
        "title": "Beach Cleanup Drive",
        "ngoId": "ngo_id_1",
        "description": "Join us for a community beach cleanup event",
        "skills": ["teamwork", "physical fitness"],
        "status": "open",
        "viewAction": "/api/opportunities/opportunity_id_1"
      }
    ]
  }
}
```

## Architecture
The volunteer dashboard follows clean architecture with separation of concerns:

### 📁 File Structure
```
server/src/api/modules/volunteer/
├── volunteer-dashboard.service.ts    # Business logic & data fetching
├── volunteer-dashboard.controller.ts # HTTP request handling
└── volunteer-dashboard.routes.ts     # Route definitions
```

### 🔧 Service Layer (`volunteer-dashboard.service.ts`)
- **Purpose**: Contains all business logic and database operations
- **Functions**: `getVolunteerDashboardDataService(volunteerId)`
- **Data Sources**: User model, Opportunity model
- **Features**: Input validation, error handling, data transformation

### 🎯 Controller Layer (`volunteer-dashboard.controller.ts`)
- **Purpose**: Handles HTTP requests and responses
- **Functions**: `getVolunteerDashboard(req, res)`
- **Features**: Parameter validation, error responses, success formatting

### 🛣️ Routes Layer (`volunteer-dashboard.routes.ts`)
- **Purpose**: Defines API endpoints and middleware
- **Middleware**: JWT authentication via `authenticateToken`
- **Route**: `GET /dashboard/:volunteerId`

## Testing Steps

### Step 1: Create Test Volunteer (if not already done)
```json
POST /api/users/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john.volunteer@example.com",
  "password": "SecurePass123!",
  "role": "volunteer",
  "bio": "Environmental enthusiast passionate about conservation",
  "skills": "teamwork, communication, leadership, problem-solving",
  "availability": "weekends and evenings available"
}
```

### Step 2: Login Volunteer
```json
POST /api/users/login
Content-Type: application/json

{
  "email": "john.volunteer@example.com",
  "password": "SecurePass123!"
}
```
**Save the JWT token and volunteerId from response!**

### Step 3: Create Test NGOs and Opportunities (for opportunities display)
```json
POST /api/users/register
Content-Type: application/json

{
  "name": "Green Earth Foundation",
  "email": "admin@greenearth.org",
  "password": "SecurePass123!",
  "role": "ngo",
  "organizationName": "Green Earth Foundation",
  "organizationDescription": "Environmental conservation NGO"
}
```

Login NGO and create opportunities:
```json
POST /api/opportunities
Authorization: Bearer NGO_JWT_TOKEN
Content-Type: application/json

{
  "title": "Beach Cleanup Drive",
  "description": "Join us for a community beach cleanup event to protect marine life",
  "location": "Santa Monica Beach",
  "required_skills": ["teamwork", "physical fitness"],
  "time_commitment": "4 hours",
  "status": "open"
}
```

```json
POST /api/opportunities
Authorization: Bearer NGO_JWT_TOKEN
Content-Type: application/json

{
  "title": "Tree Planting Initiative",
  "description": "Help us plant 1000 trees in the city park for a greener future",
  "location": "Central Park",
  "required_skills": ["gardening", "teamwork"],
  "time_commitment": "6 hours",
  "status": "open"
}
```

### Step 4: Test Volunteer Dashboard API
```json
GET /api/volunteer/dashboard/YOUR_VOLUNTEER_ID
Authorization: Bearer YOUR_VOLUNTEER_JWT_TOKEN
```

## Expected Results

### Volunteer Info:
- **name**: Volunteer's full name
- **role**: "volunteer"
- **skills**: Array of skills (parsed from comma-separated string)
- **activity**: Availability information

### Menu:
- Static array with 3 navigation items
- Dashboard, Opportunities, Messages

### Find Opportunities:
- **ctaLabel**: "Browse All Opportunities"
- **action**: "/api/opportunities"

### Opportunities:
- Last 5 open opportunities
- Each with id, title, ngoId, description, skills, status, viewAction
- Sorted by creation date (newest first)

## Sample Test URLs (Replace with your actual IDs):
```bash
# Test volunteer dashboard
GET http://localhost:5000/api/volunteer/dashboard/YOUR_VOLUNTEER_ID
Authorization: Bearer YOUR_VOLUNTEER_JWT_TOKEN

# View specific opportunity
GET http://localhost:5000/api/opportunities/OPPORTUNITY_ID

# Browse all opportunities
GET http://localhost:5000/api/opportunities
```

## Error Handling

### Common Responses:
- **400 Bad Request**: Invalid volunteer ID format
- **401 Unauthorized**: Missing or invalid JWT token
- **404 Not Found**: Volunteer not found or wrong role
- **500 Internal Server Error**: Database or server issues

### Troubleshooting:
1. **401 Unauthorized**: Check JWT token in Authorization header
2. **404 Volunteer not found**: Verify volunteerId exists with role = "volunteer"
3. **Empty opportunities**: Create open opportunities via NGO account
4. **Skills parsing**: Skills are split by comma from the skills field

## Testing Checklist:
- [ ] volunteerInfo returns correct volunteer details
- [ ] volunteerInfo.skills is properly parsed array
- [ ] menu returns 3 static menu items
- [ ] findOpportunities returns correct CTA
- [ ] opportunities returns up to 5 open opportunities
- [ ] opportunities include all required fields
- [ ] viewAction URLs are correctly formatted
- [ ] Authentication middleware works
- [ ] Error responses are proper JSON format

## Integration Notes:
- Route is integrated at `/api/volunteer/dashboard/:volunteerId`
- Uses JWT authentication middleware
- Follows same response pattern as NGO dashboard
- Service layer can be easily extended for additional features

The volunteer dashboard API is now complete and ready for frontend integration! 🚀