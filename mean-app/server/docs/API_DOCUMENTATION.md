# 🌟 SkillBridge API Documentation

## 📖 Overview

Welcome to the **SkillBridge Volunteer Management API**! This comprehensive MEAN Stack API connects NGOs with passionate volunteers through a robust, secure, and well-documented interface.

## 🚀 Quick Start

### Accessing the Interactive Documentation

Once the server is running, you can access the **Swagger UI** at:

```
http://localhost:5000/api-docs
```

The raw OpenAPI JSON specification is available at:

```
http://localhost:5000/api-docs.json
```

### Starting the Server

```bash
cd server
npm install
npm run dev
```

The server will start on `http://localhost:5000`

---

## 🔐 Authentication Flow

### Step 1: Register a New User

**Endpoint:** `POST /api/users/register`

Choose your role: `volunteer` or `ngo`

**Example Request (Volunteer):**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "SecurePass123!",
  "role": "volunteer",
  "location": "San Francisco, CA",
  "skills": "Teaching, Environmental Conservation, Event Planning",
  "availability": "Weekends and evenings"
}
```

**Example Request (NGO):**
```json
{
  "name": "John Doe",
  "email": "john@greenearth.org",
  "password": "SecurePass123!",
  "role": "ngo",
  "organizationName": "Green Earth Foundation",
  "organizationDescription": "Environmental conservation nonprofit",
  "website": "https://greenearth.org"
}
```

### Step 2: Verify Your Email

After registration, check your email for a verification link:
- Click the link or manually visit: `GET /api/users/verify-email?token=<your_token>`

### Step 3: Login

**Endpoint:** `POST /api/users/login`

```json
{
  "email": "jane@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "role": "volunteer"
    }
  }
}
```

### Step 4: Use the Token

1. **In Swagger UI:**
   - Click the 🔓 **Authorize** button at the top
   - Enter: `Bearer <your_token>` (include the word "Bearer" followed by a space)
   - Click **Authorize**
   - Now you can test all protected endpoints!

2. **In Your Application:**
   ```javascript
   fetch('http://localhost:5000/api/opportunities', {
     headers: {
       'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
       'Content-Type': 'application/json'
     }
   })
   ```

---

## 📚 API Endpoints Overview

### 🔐 Authentication (`/api/users`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/register` | Register new user | ❌ | - |
| POST | `/login` | Login and get JWT token | ❌ | - |
| GET | `/verify-email` | Verify email address | ❌ | - |
| GET | `/:id` | Get user profile | ✅ | Any |
| PUT | `/:id` | Update user profile | ✅ | Any |

### 🎯 Opportunities (`/api/opportunities`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/` | Create opportunity | ✅ | NGO |
| GET | `/` | List all opportunities | ❌ | - |
| GET | `/ngo/:ngoId` | Get NGO's opportunities | ❌ | - |
| GET | `/:id` | Get single opportunity | ❌ | - |
| PUT | `/:id` | Update opportunity | ✅ | NGO |
| DELETE | `/:id` | Delete opportunity | ✅ | NGO |

### 📝 Applications (`/api/applications`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/` | Create application | ✅ | Volunteer |
| GET | `/volunteer/:id` | Get volunteer's applications | ✅ | Any |
| GET | `/opportunity/:id` | Get opportunity's applications | ✅ | NGO |
| GET | `/:id` | Get single application | ✅ | Any |
| PUT | `/:id/status` | Update application status | ✅ | NGO |

### 📊 Dashboards (`/api/dashboard`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/ngo/:ngoId` | Get NGO dashboard data | ✅ | NGO |
| GET | `/volunteer/:volunteerId` | Get volunteer dashboard data | ✅ | Volunteer |

---

## 🎨 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data here
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description here"
}
```

### Common HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT |
| 201 | Created | Successful POST |
| 400 | Bad Request | Validation error |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Internal server error |

---

## 💡 Usage Examples

### Creating an Opportunity (NGO)

```javascript
// 1. Login as NGO and get token
const loginResponse = await fetch('http://localhost:5000/api/users/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'john@greenearth.org',
    password: 'SecurePass123!'
  })
});
const { data: { token } } = await loginResponse.json();

// 2. Create opportunity
const createResponse = await fetch('http://localhost:5000/api/opportunities', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'Beach Cleanup Drive',
    description: 'Help us clean our local beaches',
    location: 'Santa Monica Beach, CA',
    required_skills: ['Physical Fitness', 'Teamwork'],
    time_commitment: '4 hours on Saturday',
    status: 'open'
  })
});
```

### Applying to an Opportunity (Volunteer)

```javascript
// 1. Login as volunteer and get token
const loginResponse = await fetch('http://localhost:5000/api/users/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'jane@example.com',
    password: 'SecurePass123!'
  })
});
const { data: { token } } = await loginResponse.json();

// 2. Apply to opportunity
const applyResponse = await fetch('http://localhost:5000/api/applications', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    opportunity_id: '507f1f77bcf86cd799439011',
    motivation: 'I am passionate about ocean conservation and have participated in 10+ beach cleanups.'
  })
});
```

### Viewing Dashboard (NGO)

```javascript
const dashboardResponse = await fetch(
  `http://localhost:5000/api/dashboard/ngo/${ngoId}`,
  {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  }
);

const dashboard = await dashboardResponse.json();
console.log('Total Opportunities:', dashboard.overview.totalOpportunities);
console.log('Pending Applications:', dashboard.overview.pendingApplications);
```

---

## 🛠️ Tech Stack

- **Backend Framework:** Express.js with TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Email Service:** Nodemailer
- **API Documentation:** Swagger/OpenAPI 3.0
- **Documentation UI:** swagger-ui-express
- **Spec Generation:** swagger-jsdoc

---

## 🔒 Security Features

1. **JWT Authentication:** Secure token-based authentication
2. **Role-Based Access Control (RBAC):** Separate permissions for NGOs and Volunteers
3. **Password Hashing:** Secure password storage using bcrypt
4. **Email Verification:** Account activation via email
5. **Protected Routes:** Middleware-based route protection
6. **Input Validation:** Request validation and sanitization

---

## 📝 Data Models

### User Model
```typescript
{
  _id: ObjectId,
  name: string,
  email: string (unique),
  password: string (hashed),
  role: 'volunteer' | 'ngo',
  is_verified: boolean,
  location?: string,
  bio?: string,
  
  // Volunteer-specific
  skills?: string,
  availability?: string,
  
  // NGO-specific
  organizationName?: string,
  organizationDescription?: string,
  website?: string,
  
  createdAt: Date,
  updatedAt: Date
}
```

### Opportunity Model
```typescript
{
  _id: ObjectId,
  title: string,
  description: string,
  location: string,
  required_skills: string[],
  time_commitment: string,
  status: 'open' | 'closed',
  ngo_id: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

### Application Model
```typescript
{
  _id: ObjectId,
  opportunity_id: ObjectId,
  volunteer_id: ObjectId,
  motivation: string,
  status: 'pending' | 'accepted' | 'rejected',
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🧪 Testing the API

### Using Swagger UI (Recommended)

1. Navigate to http://localhost:5000/api-docs
2. Click on any endpoint to expand it
3. Click **"Try it out"**
4. Fill in the required parameters
5. Click **"Execute"**
6. View the response below

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Pass123!","role":"volunteer"}'

# Login
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Pass123!"}'

# Get opportunities (with auth)
curl -X GET http://localhost:5000/api/opportunities \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using Postman

1. Import the OpenAPI spec: http://localhost:5000/api-docs.json
2. Postman will automatically create a collection with all endpoints
3. Set up environment variable for your token
4. Start testing!

---

## 🤝 API Best Practices

### Rate Limiting
Currently not implemented, but recommended for production:
- 100 requests per 15 minutes per IP for public endpoints
- 1000 requests per 15 minutes for authenticated users

### Pagination
For endpoints returning lists, consider adding query parameters:
```
GET /api/opportunities?page=1&limit=10
```

### Filtering & Sorting
```
GET /api/opportunities?status=open&location=CA&sort=-createdAt
```

### Error Handling
Always check the `success` field in responses:
```javascript
const response = await fetch('/api/opportunities');
const result = await response.json();

if (!result.success) {
  console.error('Error:', result.message);
  return;
}

// Process result.data
```

---

## 📞 Support & Contributing

### Getting Help
- Check the Swagger UI for endpoint details
- Review this documentation
- Check the GitHub repository issues

### Reporting Issues
1. Check if the issue already exists
2. Provide detailed reproduction steps
3. Include relevant error messages
4. Specify your environment (OS, Node version, etc.)

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Update documentation
6. Submit a pull request

---

## 📄 License

This project is licensed under the MIT License.

---

## 🎉 Happy Coding!

For more information, visit the [GitHub Repository](https://github.com/springboardmentor182a20-oss/skillbridge-full-stack)

**Made with ❤️ by the SkillBridge Team**
