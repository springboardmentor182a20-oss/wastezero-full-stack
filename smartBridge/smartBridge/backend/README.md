# SmartBridge Backend API

A Node.js, Express.js, and TypeScript backend API for the SmartBridge NGO & Volunteer platform with authentication and email verification.

## Features

- User registration and authentication
- Email verification system
- JWT-based authentication
- Password reset functionality
- Role-based access control (NGO/Volunteer)
- Data validation
- Rate limiting
- Security middleware
- MongoDB integration

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Email service (Gmail SMTP configured)

## Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp env.example .env
   ```

4. Configure your `.env` file with the following variables:
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Database Configuration
   MONGODB_URI=mongodb://localhost:27017/smartbridge

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d

   # Email Configuration (Using Gmail SMTP)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password

   # Frontend URL
   FRONTEND_URL=http://localhost:4200

   # Email Verification
   EMAIL_VERIFICATION_EXPIRE=24h
   ```

## Email Setup (Gmail)

1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
   - Use this password in your `.env` file

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

## API Endpoints

### Authentication

#### Register User
- **POST** `/api/auth/register`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "role": "volunteer" // or "ngo"
  }
  ```

#### Complete Volunteer Registration
- **POST** `/api/auth/register/volunteer`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "fullName": "John Doe",
    "age": 25,
    "phoneNumber": "+1234567890",
    "location": "New York",
    "interestArea": "Education"
  }
  ```

#### Complete NGO Registration
- **POST** `/api/auth/register/ngo`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "organisationName": "Help Foundation",
    "location": "New York",
    "description": "We help communities...",
    "contactPersonName": "Jane Smith",
    "phoneNumber": "+1234567890",
    "website": "https://helpfoundation.org"
  }
  ```

#### Login
- **POST** `/api/auth/login`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

#### Verify Email
- **GET** `/api/auth/verify-email?token=<verification_token>`

#### Forgot Password
- **POST** `/api/auth/forgot-password`
- **Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```

#### Reset Password
- **POST** `/api/auth/reset-password`
- **Body:**
  ```json
  {
    "token": "<reset_token>",
    "password": "newpassword123"
  }
  ```

#### Get Profile
- **GET** `/api/auth/profile`
- **Headers:** `Authorization: Bearer <token>`

## Database Models

### User
- Basic authentication information
- Email verification status
- Role (ngo/volunteer)

### Volunteer
- Personal information
- Skills and interests
- Contact details

### NGO
- Organization information
- Contact person details
- Description and focus areas

## Security Features

- Password hashing with bcrypt
- JWT tokens for authentication
- Rate limiting
- CORS protection
- Helmet for security headers
- Input validation with Joi
- Email verification requirement

## Error Handling

All API responses follow this format:

```json
{
  "success": boolean,
  "message": string,
  "data": object, // optional
  "errors": string // optional, for validation errors
}
```

## Development

### Project Structure
```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── email.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   └── validation.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── Volunteer.ts
│   │   └── NGO.ts
│   ├── routes/
│   │   └── auth.ts
│   └── server.ts
├── package.json
├── tsconfig.json
└── README.md
```

### Adding New Routes
1. Create route file in `src/routes/`
2. Import and use in `server.ts`
3. Add appropriate middleware and validation

## Testing

Run tests with:
```bash
npm test
```

## Deployment

1. Set `NODE_ENV=production` in your environment
2. Build the application: `npm run build`
3. Start with: `npm start`
4. Ensure MongoDB is accessible
5. Configure email service for production
