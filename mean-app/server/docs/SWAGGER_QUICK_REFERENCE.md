# 🚀 Swagger Implementation - Quick Reference

## ✅ What's Been Implemented

### 📦 Dependencies Added
- `swagger-ui-express`: ^5.0.1 - Interactive API documentation UI
- `swagger-jsdoc`: ^6.2.8 - Generates OpenAPI spec from JSDoc comments
- `@types/swagger-ui-express`: ^4.1.6 - TypeScript definitions
- `@types/swagger-jsdoc`: ^6.0.4 - TypeScript definitions

### 📝 Files Created/Modified

#### New Files:
1. **`server/src/config/swagger.ts`**
   - Complete OpenAPI 3.0 specification
   - Security schemes (JWT Bearer authentication)
   - Component schemas (User, Opportunity, Application)
   - API tags and descriptions
   - Example data for all models

2. **`server/docs/API_DOCUMENTATION.md`**
   - Comprehensive API guide
   - Authentication flow tutorial
   - Usage examples for all endpoints
   - Testing guides (Swagger UI, cURL, Postman)
   - Data models and best practices

#### Modified Files:
1. **`server/src/app.ts`**
   - Mounted Swagger UI at `/api-docs`
   - Added custom CSS styling (~80 lines)
   - Exposed JSON spec at `/api-docs.json`

2. **`server/src/api/modules/user/user.routes.ts`**
   - 5 endpoints fully documented with JSDoc annotations

3. **`server/src/api/modules/opportunity/opportunity.routes.ts`**
   - 6 endpoints fully documented

4. **`server/src/api/modules/application/application.routes.ts`**
   - 5 endpoints fully documented

5. **`server/src/api/modules/dashboard/ngo/ngo-dashboard.routes.ts`**
   - 1 endpoint documented with comprehensive response schema

6. **`server/src/api/modules/dashboard/volunteer/volunteer-dashboard.routes.ts`**
   - 1 endpoint documented

7. **`README.md`**
   - Added API documentation section
   - Links to Swagger UI and detailed docs

### 📊 Documented Endpoints

#### 🔐 Authentication (5 endpoints)
- ✅ `POST /api/users/register` - User registration
- ✅ `POST /api/users/login` - User login (get JWT token)
- ✅ `GET /api/users/verify-email` - Email verification
- ✅ `GET /api/users/:id` - Get user profile
- ✅ `PUT /api/users/:id` - Update user profile

#### 🎯 Opportunities (6 endpoints)
- ✅ `POST /api/opportunities` - Create opportunity (NGO)
- ✅ `GET /api/opportunities` - List opportunities
- ✅ `GET /api/opportunities/ngo/:ngoId` - Get NGO's opportunities
- ✅ `GET /api/opportunities/:id` - Get single opportunity
- ✅ `PUT /api/opportunities/:id` - Update opportunity
- ✅ `DELETE /api/opportunities/:id` - Delete opportunity

#### 📝 Applications (5 endpoints)
- ✅ `POST /api/applications` - Create application (Volunteer)
- ✅ `GET /api/applications/volunteer/:id` - Get volunteer's applications
- ✅ `GET /api/applications/opportunity/:id` - Get opportunity's applications (NGO)
- ✅ `GET /api/applications/:id` - Get single application
- ✅ `PUT /api/applications/:id/status` - Update application status (NGO)

#### 📊 Dashboards (2 endpoints)
- ✅ `GET /api/dashboard/ngo/:ngoId` - NGO dashboard data
- ✅ `GET /api/dashboard/volunteer/:volunteerId` - Volunteer dashboard data

**Total: 18 endpoints fully documented**

---

## 🎨 Custom Styling Features

### Color Coding by HTTP Method
- 🟢 **POST** (Create): Green `#49cc90`
- 🔵 **GET** (Read): Blue `#61affe`
- 🟠 **PUT** (Update): Orange `#fca130`
- 🔴 **DELETE**: Red `#f93e3e`

### UI Enhancements
- ✨ Removed topbar for cleaner look
- 📝 Enhanced info section typography
- 🎨 Styled tags with rounded corners
- 🔘 Professional button styling with hover effects
- 📊 Clean table layouts with bold headers
- 📦 Enhanced model/schema displays
- 🎯 Custom favicon and page title

---

## 🚀 How to Use

### 1. Start the Server
```bash
cd server
npm run dev
```
Server starts at: `http://localhost:5000`

### 2. Access Swagger UI
Open in browser: **http://localhost:5000/api-docs**

### 3. Authenticate
1. Register a user: `POST /api/users/register`
2. Verify email (check console or email)
3. Login: `POST /api/users/login` - Copy the token
4. Click 🔓 **Authorize** button at top
5. Enter: `Bearer <your_token>`
6. Click **Authorize**

### 4. Test Endpoints
- Click any endpoint to expand
- Click **"Try it out"**
- Fill in parameters
- Click **"Execute"**
- View response

---

## 📖 For Frontend Developers

### Authentication Flow
```typescript
// 1. Register
const response = await fetch('http://localhost:5000/api/users/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'SecurePass123!',
    role: 'volunteer' // or 'ngo'
  })
});

// 2. Login
const loginRes = await fetch('http://localhost:5000/api/users/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'john@example.com',
    password: 'SecurePass123!'
  })
});
const { data: { token } } = await loginRes.json();

// 3. Use token for authenticated requests
const opportunities = await fetch('http://localhost:5000/api/opportunities', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Response Format
All responses follow this structure:
```typescript
{
  success: boolean;
  message: string;
  data?: any; // Only present in success responses
}
```

### Error Handling
```typescript
const response = await fetch('/api/opportunities');
const result = await response.json();

if (!result.success) {
  console.error('Error:', result.message);
  // Handle error
  return;
}

// Process result.data
console.log('Opportunities:', result.data);
```

---

## 🔧 Maintenance & Updates

### Adding New Endpoints

1. **Add JSDoc comment above route:**
```typescript
/**
 * @swagger
 * /api/your-endpoint:
 *   get:
 *     tags: [YourTag]
 *     summary: Brief description
 *     description: Detailed description
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/YourSchema'
 */
router.get('/your-endpoint', yourController);
```

2. **Add new schema (if needed) in `swagger.ts`:**
```typescript
YourSchema: {
  type: 'object',
  properties: {
    field1: { type: 'string', example: 'value' },
    field2: { type: 'number', example: 123 }
  }
}
```

3. **Restart server** - Changes auto-reload!

### Adding New Tags
Add to `swagger.ts` tags array:
```typescript
{
  name: 'YourTag',
  description: 'Description of your tag'
}
```

---

## 📝 JSDoc Pattern Reference

### GET Endpoint
```typescript
/**
 * @swagger
 * /api/resource/{id}:
 *   get:
 *     tags: [ResourceTag]
 *     summary: Get resource by ID
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
```

### POST Endpoint
```typescript
/**
 * @swagger
 * /api/resource:
 *   post:
 *     tags: [ResourceTag]
 *     summary: Create resource
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [field1]
 *             properties:
 *               field1:
 *                 type: string
 *                 example: 'value'
 *     responses:
 *       201:
 *         description: Created
 */
```

---

## 🎯 Next Steps (Optional Enhancements)

- [ ] Add response examples to more endpoints
- [ ] Add query parameter documentation for filtering
- [ ] Add pagination documentation
- [ ] Add rate limiting information
- [ ] Add webhook documentation (if applicable)
- [ ] Add export to Postman collection button
- [ ] Add API versioning documentation

---

## 📚 Resources

- **Swagger UI**: http://localhost:5000/api-docs
- **OpenAPI JSON**: http://localhost:5000/api-docs.json
- **Detailed Guide**: [server/docs/API_DOCUMENTATION.md](../docs/API_DOCUMENTATION.md)
- **OpenAPI Spec**: https://swagger.io/specification/
- **swagger-jsdoc Docs**: https://github.com/Surnet/swagger-jsdoc

---

## 🐛 Troubleshooting

### Swagger UI not loading
- Check server is running: `npm run dev`
- Check console for errors
- Verify swagger packages installed: `npm list swagger-ui-express`

### Endpoints not showing
- Check JSDoc syntax in route files
- Ensure routes are imported in `app.ts`
- Verify file paths in `swagger.ts` apis array

### Authentication not working
- Check token format: `Bearer <token>`
- Verify token is valid (not expired)
- Check JWT_SECRET in `.env`

### Styling issues
- Custom CSS is in `app.ts` swaggerUi.setup() config
- Clear browser cache
- Check browser console for CSS errors

---

**✅ All 18 endpoints are documented and ready to use!**

Happy coding! 🚀
