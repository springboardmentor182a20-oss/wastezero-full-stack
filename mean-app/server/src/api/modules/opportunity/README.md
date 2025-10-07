# Opportunity Module (Refactored with Service Layer)

## Overview
The Opportunity module has been refactored to follow clean architecture principles with proper separation of concerns using a service layer.

## Structure
```
opportunity/
├── opportunity.model.ts      → Mongoose schema and model
├── opportunity.service.ts    → Business logic layer
├── opportunity.controller.ts → Route handlers (clean)
├── opportunity.routes.ts     → Express routes
└── README.md                → Documentation
```

## Architecture Benefits
- **Separation of Concerns**: Controllers handle HTTP, services handle business logic
- **Reusable Logic**: Service functions can be used by other modules
- **Testable**: Service layer can be unit tested independently
- **Maintainable**: Easy to modify business logic without touching controllers
- **Type Safe**: Proper TypeScript interfaces for all operations

## API Endpoints

### 1. **POST /api/opportunities** - Create Opportunity
**Purpose**: NGO creates new volunteer opportunity
**Service**: `createOpportunityService()`
**Body**:
```json
{
  "title": "Math Tutor Needed",
  "description": "Help students with mathematics",
  "required_skills": ["Teaching", "Mathematics"],
  "duration": "3 months",
  "location": "Boston, MA",
  "ngo_id": "67123abc456def789",
  "time_commitment": "3 hours/week",
  "contact_email": "volunteer@ngo.org"
}
```

### 2. **GET /api/opportunities** - Get All Opportunities
**Purpose**: List all opportunities with optional filters
**Service**: `getAllOpportunitiesService()`
**Query Parameters**:
- `status` - Filter by status (open, closed, filled)
- `ngo_id` - Filter by NGO
- `location` - Filter by location (partial match)
- `skill` - Filter by required skill
- `duration` - Filter by duration (partial match)

### 3. **GET /api/opportunities/:id** - Get Opportunity Details
**Purpose**: Get specific opportunity with full details
**Service**: `getOpportunityByIdService()`

### 4. **PUT /api/opportunities/:id** - Update Opportunity
**Purpose**: NGO updates their opportunity
**Service**: `updateOpportunityService()`
**Body**: Any fields to update (title, description, status, etc.)

### 5. **DELETE /api/opportunities/:id** - Delete Opportunity
**Purpose**: NGO deletes their opportunity
**Service**: `deleteOpportunityService()`

### 6. **GET /api/opportunities/ngo/:ngoId** - Get NGO's Opportunities
**Purpose**: Get all opportunities created by specific NGO
**Service**: `getOpportunitiesByNGOService()`

## Service Layer Functions

### Core Services:
1. **`createOpportunityService(payload)`** - Creates new opportunity with validation
2. **`getAllOpportunitiesService(filters)`** - Retrieves opportunities with filtering
3. **`getOpportunityByIdService(id)`** - Gets single opportunity by ID  
4. **`updateOpportunityService(id, payload, ngoId?)`** - Updates opportunity with authorization
5. **`deleteOpportunityService(id, ngoId?)`** - Deletes opportunity with authorization
6. **`getOpportunitiesByNGOService(ngoId)`** - Gets all opportunities for an NGO

### Validation & Security:
- MongoDB ObjectId validation
- NGO role verification
- Ownership verification for updates/deletes
- Required field validation
- Data sanitization

## Usage Examples

### Using Service Layer Directly:
```typescript
import { createOpportunityService } from './opportunity.service';

// In another module
const opportunity = await createOpportunityService({
  title: "Test Opportunity",
  description: "Test description",
  // ... other fields
});
```

### API Testing:
```bash
# Create opportunity
POST http://localhost:5000/api/opportunities
{
  "title": "Reading Tutor",
  "description": "Help children with reading",
  "ngo_id": "YOUR_NGO_ID",
  "required_skills": ["Teaching", "Reading"],
  "location": "New York, NY",
  "duration": "6 months"
}

# Get all opportunities
GET http://localhost:5000/api/opportunities

# Filter by NGO
GET http://localhost:5000/api/opportunities?ngo_id=YOUR_NGO_ID

# Get NGO's opportunities
GET http://localhost:5000/api/opportunities/ngo/YOUR_NGO_ID
```

## Error Handling
All service functions throw structured errors:
```typescript
throw { status: 400, message: 'Validation error message' };
```

Controllers catch and format these appropriately:
```json
{
  "success": false,
  "message": "Error message"
}
```

## TypeScript Interfaces
- `CreateOpportunityPayload` - For creating opportunities
- `UpdateOpportunityPayload` - For updating opportunities
- Proper typing for all service parameters and returns

The opportunity module now follows clean architecture with proper separation between HTTP handling and business logic!