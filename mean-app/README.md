# 🌟 SkillBridge - Volunteer Management Platform

[![MEAN Stack](https://img.shields.io/badge/Stack-MEAN-green)](https://www.mongodb.com/mean-stack)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.9+-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)

> A comprehensive volunteer management platform connecting NGOs with passionate volunteers

## 📖 About

SkillBridge is a full-stack MEAN (MongoDB, Express.js, Angular, Node.js) application that bridges the gap between Non-Governmental Organizations (NGOs) and volunteers. The platform enables NGOs to post volunteer opportunities while allowing volunteers to discover and apply for meaningful causes.

## ✨ Features

### 🔐 Authentication & Authorization
- **Secure Registration & Login**: JWT-based authentication system
- **Role-Based Access Control**: Separate dashboards for NGOs and Volunteers
- **Email Verification**: Secure account activation via email

### 📊 NGO Features
- **Dashboard Analytics**: Real-time metrics and statistics
- **Opportunity Management**: Create, edit, and manage volunteer opportunities
- **Application Review**: Accept or reject volunteer applications
- **Volunteer Tracking**: Monitor accepted volunteers and their status

### 🎯 Volunteer Features
- **Opportunity Discovery**: Browse and search volunteer opportunities
- **Smart Matching**: Find opportunities matching your skills and interests
- **Application Tracking**: Monitor application status in real-time
- **Profile Management**: Showcase skills and availability

### 📝 Application System
- **Easy Apply**: Submit applications with motivation statements
- **Status Updates**: Real-time application status notifications
- **Communication**: Feedback system between NGOs and volunteers

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/springboardmentor182a20-oss/skillbridge-full-stack.git
cd skillbridge-full-stack/mean-app

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Environment Setup

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillbridge
JWT_SECRET=your_jwt_secret_key_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password
CLIENT_URL=http://localhost:4200
```

### Running the Application

```bash
# Start MongoDB (if not running as a service)
mongod

# Start the backend server (from server directory)
cd server
npm run dev
# Server runs on http://localhost:5000

# Start the Angular client (from client directory)
cd client
ng serve
# Client runs on http://localhost:4200
```

## 📚 API Documentation

### Interactive Swagger Documentation

Once the server is running, access the comprehensive API documentation at:

**🔗 http://localhost:5000/api-docs**

The Swagger UI provides:
- 📖 Complete endpoint documentation
- 🧪 Interactive API testing
- 📋 Request/response examples
- 🔐 Built-in authentication testing
- 📊 Data model schemas

### Quick API Overview

| Module | Base URL | Description |
|--------|----------|-------------|
| 🔐 Authentication | `/api/users` | Register, login, profile management |
| 🎯 Opportunities | `/api/opportunities` | Browse and manage opportunities |
| 📝 Applications | `/api/applications` | Submit and manage applications |
| 📊 Dashboards | `/api/dashboard` | NGO and Volunteer dashboards |

### Authentication Flow

1. **Register**: `POST /api/users/register`
2. **Verify Email**: Check your email and click verification link
3. **Login**: `POST /api/users/login` - Get JWT token
4. **Use Token**: Include in Authorization header: `Bearer <token>`

### Detailed Documentation

For comprehensive API documentation with examples, see:
- **[Complete API Guide](./server/docs/API_DOCUMENTATION.md)**
- **Swagger UI**: http://localhost:5000/api-docs
- **OpenAPI Spec**: http://localhost:5000/api-docs.json

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Email**: Nodemailer
- **API Docs**: Swagger/OpenAPI 3.0

### Frontend
- **Framework**: Angular 16.2+
- **Language**: TypeScript
- **UI Components**: Angular Material
- **State Management**: RxJS
- **HTTP Client**: HttpClient
- **Routing**: Angular Router

### Development Tools
- **API Testing**: Swagger UI
- **Code Quality**: ESLint, Prettier
- **Version Control**: Git

## 📁 Project Structure

```
mean-app/
├── client/                 # Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/      # Core services and guards
│   │   │   ├── features/  # Feature modules
│   │   │   ├── layouts/   # Layout components
│   │   │   ├── shared/    # Shared components
│   │   │   └── state/     # State management
│   │   ├── assets/        # Static assets
│   │   └── environments/  # Environment configs
│   └── package.json
│
├── server/                # Node.js backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── middlewares/    # Auth, validation, etc.
│   │   │   └── modules/
│   │   │       ├── user/       # User auth & profiles
│   │   │       ├── opportunity/# Opportunities
│   │   │       ├── application/# Applications
│   │   │       └── dashboard/  # Dashboard data
│   │   ├── config/        # Swagger, database configs
│   │   ├── tests/         # Unit and integration tests
│   │   └── utils/         # Utility functions
│   ├── docs/              # API documentation
│   └── package.json
│
├── config/                # Shared configuration
├── docs/                  # Project documentation
└── scripts/               # Build and deployment scripts
```

## 🧪 Testing

### Backend Testing
```bash
cd server
npm test
```

### Frontend Testing
```bash
cd client
ng test
```

### E2E Testing
```bash
cd client
ng e2e
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/AmazingFeature`
3. Commit your changes: `git commit -m 'Add some AmazingFeature'`
4. Push to the branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

### Branch Convention
- `main-group-A`: Main development branch
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `hotfix/*`: Production hotfixes

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

**Group A - SkillBridge Development Team**

## 📞 Support

For issues, questions, or suggestions:
- 📧 Email: support@skillbridge.com
- 🐛 Issues: [GitHub Issues](https://github.com/springboardmentor182a20-oss/skillbridge-full-stack/issues)
- 📖 Documentation: [API Docs](./server/docs/API_DOCUMENTATION.md)

## 🎯 Roadmap

- [ ] Real-time notifications
- [ ] Advanced search and filtering
- [ ] Volunteer hours tracking
- [ ] Certificate generation
- [ ] Mobile app (React Native)
- [ ] Social media integration
- [ ] Multi-language support

## ⭐ Show Your Support

Give a ⭐️ if this project helped you!

---

**Made with ❤️ by the SkillBridge Team**
