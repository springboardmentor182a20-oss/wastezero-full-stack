# SmartBridge Setup Guide

This guide will help you set up the complete SmartBridge application with both frontend (Angular) and backend (Node.js + Express + TypeScript) with email verification.

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Email service (Gmail recommended)

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd smartBridge/backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Copy the example environment file:
```bash
cp env.example .env
```

Edit the `.env` file with your configuration:
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/smartbridge

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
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

### 4. Email Setup (Gmail)
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
   - Use this password in your `.env` file

### 5. Start MongoDB
Make sure MongoDB is running:
```bash
# For local MongoDB
mongod

# Or if using MongoDB as a service
sudo systemctl start mongod
```

### 6. Run Backend
```bash
# Development mode (with auto-restart)
npm run dev

# Or production mode
npm run build
npm start
```

The backend will be available at `http://localhost:3000`

## Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd smartBridge
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Frontend
```bash
npm start
```

The frontend will be available at `http://localhost:4200`

## API Endpoints

### Authentication Endpoints

#### Register User
- **POST** `/api/auth/register`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "role": "volunteer"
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

#### Get Profile
- **GET** `/api/auth/profile`
- **Headers:** `Authorization: Bearer <token>`

## User Flow

### 1. Registration Process
1. User visits registration page and selects role (NGO/Volunteer)
2. User fills basic information (email, password)
3. System creates user account and sends verification email
4. User completes profile information (volunteer/NGO specific details)
5. User can login after email verification

### 2. Login Process
1. User enters email and password
2. System validates credentials
3. If email is verified, user is logged in and redirected to dashboard
4. If email is not verified, user is prompted to verify email

### 3. Email Verification
1. User receives verification email after registration
2. User clicks verification link
3. System verifies token and activates account
4. User can now login

## Database Schema

### User Collection
- `_id`: ObjectId
- `email`: String (unique)
- `password`: String (hashed)
- `role`: String (ngo/volunteer)
- `isEmailVerified`: Boolean
- `emailVerificationToken`: String
- `emailVerificationExpires`: Date
- `createdAt`: Date
- `updatedAt`: Date

### Volunteer Collection
- `_id`: ObjectId
- `userId`: ObjectId (reference to User)
- `fullName`: String
- `age`: Number
- `phoneNumber`: String
- `location`: String
- `interestArea`: String
- `createdAt`: Date
- `updatedAt`: Date

### NGO Collection
- `_id`: ObjectId
- `userId`: ObjectId (reference to User)
- `organisationName`: String
- `location`: String
- `description`: String
- `contactPersonName`: String
- `phoneNumber`: String
- `website`: String
- `createdAt`: Date
- `updatedAt`: Date

## Security Features

- Password hashing with bcrypt
- JWT tokens for authentication
- Email verification requirement
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Input validation with Joi
- Helmet for security headers

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGODB_URI in .env file
   - Verify network connectivity

2. **Email Not Sending**
   - Check email credentials in .env
   - Ensure Gmail app password is correct
   - Verify EMAIL_HOST and EMAIL_PORT

3. **CORS Issues**
   - Ensure FRONTEND_URL in .env matches your Angular app URL
   - Check that both frontend and backend are running

4. **JWT Token Issues**
   - Ensure JWT_SECRET is set in .env
   - Check token expiration settings

### Development Tips

1. **Backend Logs**: Check console output for detailed error messages
2. **Frontend Network Tab**: Use browser dev tools to inspect API calls
3. **Database**: Use MongoDB Compass or similar tool to inspect data
4. **Email Testing**: Use a test email address during development

## Production Deployment

### Backend Deployment
1. Set `NODE_ENV=production` in .env
2. Use a production MongoDB instance (MongoDB Atlas recommended)
3. Use a production email service (SendGrid, AWS SES, etc.)
4. Set up proper domain and SSL certificates
5. Use PM2 or similar process manager

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to static hosting (Netlify, Vercel, etc.)
3. Update API URLs for production
4. Set up proper CORS configuration

## Support

If you encounter any issues:
1. Check the console logs for both frontend and backend
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check that MongoDB is running and accessible

## Next Steps

After successful setup, you can:
1. Add more features to the dashboard
2. Implement volunteer opportunity posting
3. Add messaging system
4. Implement file uploads
5. Add more sophisticated email templates
6. Implement user profile management
