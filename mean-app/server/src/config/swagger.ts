import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '🌟 SkillBridge Volunteer Management API',
      version: '1.0.0',
      description: `
# Welcome to SkillBridge API

A comprehensive **MEAN Stack** volunteer management platform that connects NGOs with passionate volunteers.

## 🚀 Key Features

### 🔐 Authentication & Authorization
- **JWT-based Authentication**: Secure token-based authentication system
- **Role-based Access Control**: Separate permissions for NGOs and Volunteers
- **Email Verification**: Secure account verification process

### 📊 Dashboard Management
- **NGO Dashboard**: Real-time metrics, application tracking, volunteer management
- **Volunteer Dashboard**: Opportunity discovery, application status, profile management

### 🎯 Opportunity Management
- **Create & Manage**: NGOs can post volunteer opportunities
- **Search & Filter**: Find opportunities by location, skills, and status
- **Skills Matching**: Smart recommendations based on volunteer skills

### 📝 Application System
- **Easy Apply**: Volunteers can apply with motivation statements
- **Status Tracking**: Real-time application status updates
- **NGO Review**: Accept or reject applications with feedback

## 🔑 Authentication

Most endpoints require a **Bearer token** in the Authorization header:

\`\`\`
Authorization: Bearer <your_jwt_token>
\`\`\`

### Getting Started:
1. **Register**: Create an account via \`POST /api/users/register\`
2. **Verify Email**: Check your email and verify via the link provided
3. **Login**: Get your JWT token via \`POST /api/users/login\`
4. **Use Token**: Click the 🔓 **Authorize** button above and paste your token

## 📚 API Response Format

All successful responses follow this structure:
\`\`\`json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
\`\`\`

Error responses:
\`\`\`json
{
  "success": false,
  "message": "Error description"
}
\`\`\`

## 🛠️ Tech Stack
- **Backend**: Node.js, Express.js, TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Email**: Nodemailer
- **API Docs**: Swagger/OpenAPI 3.0

## 📞 Support & Contact
For issues or questions, please visit our [GitHub Repository](https://github.com/springboardmentor182a20-oss/skillbridge-full-stack)

---
**Happy Coding! 🎉**
      `,
      contact: {
        name: 'SkillBridge Development Team',
        url: 'https://github.com/springboardmentor182a20-oss/skillbridge-full-stack',
        email: 'support@skillbridge.com'
      },
      license: {
        name: 'MIT License',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      },
      {
        url: 'https://api.skillbridge.com',
        description: 'Production server (if deployed)'
      }
    ],
    tags: [
      {
        name: 'Authentication',
        description: '🔐 User registration, login, email verification, and profile management. Start here to get your JWT token!'
      },
      {
        name: 'Dashboard-NGO',
        description: '📊 NGO dashboard with comprehensive metrics, overview statistics, recent applications, and quick actions'
      },
      {
        name: 'Dashboard-Volunteer',
        description: '📊 Volunteer dashboard with profile info, available opportunities, and personalized recommendations'
      },
      {
        name: 'Opportunities',
        description: '🎯 Browse, create, and manage volunteer opportunities. NGOs can post opportunities, volunteers can discover and apply'
      },
      {
        name: 'Applications',
        description: '📝 Volunteer application management. Volunteers can apply to opportunities, NGOs can review and update application status'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token obtained from login'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'email', 'password', 'role'],
          properties: {
            _id: {
              type: 'string',
              description: 'User ID'
            },
            name: {
              type: 'string',
              description: 'Full name'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address'
            },
            role: {
              type: 'string',
              enum: ['volunteer', 'ngo'],
              description: 'User role'
            },
            is_verified: {
              type: 'boolean',
              description: 'Email verification status'
            },
            location: {
              type: 'string',
              description: 'User location (optional)'
            },
            bio: {
              type: 'string',
              description: 'User biography (optional)'
            },
            skills: {
              type: 'string',
              description: 'Comma-separated skills (Volunteer only)'
            },
            availability: {
              type: 'string',
              description: 'Availability schedule (Volunteer only)'
            },
            organizationName: {
              type: 'string',
              description: 'Organization name (NGO only)'
            },
            organizationDescription: {
              type: 'string',
              description: 'Organization description (NGO only)'
            },
            website: {
              type: 'string',
              format: 'uri',
              description: 'Organization website (NGO only)'
            }
          }
        },
        Opportunity: {
          type: 'object',
          required: ['title', 'description', 'ngo_id', 'status'],
          properties: {
            _id: {
              type: 'string',
              description: 'Opportunity ID'
            },
            title: {
              type: 'string',
              description: 'Opportunity title'
            },
            description: {
              type: 'string',
              description: 'Detailed description'
            },
            location: {
              type: 'string',
              description: 'Location of the opportunity'
            },
            required_skills: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Required skills'
            },
            time_commitment: {
              type: 'string',
              description: 'Expected time commitment'
            },
            status: {
              type: 'string',
              enum: ['open', 'closed'],
              description: 'Opportunity status'
            },
            ngo_id: {
              type: 'string',
              description: 'ID of the NGO that created this opportunity'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Application: {
          type: 'object',
          required: ['opportunity_id', 'volunteer_id'],
          properties: {
            _id: {
              type: 'string',
              description: 'Application ID',
              example: '507f191e810c19729de860ea'
            },
            opportunity_id: {
              type: 'string',
              description: 'ID of the opportunity',
              example: '507f1f77bcf86cd799439011'
            },
            volunteer_id: {
              type: 'string',
              description: 'ID of the volunteer',
              example: '507f1f77bcf86cd799439012'
            },
            motivation: {
              type: 'string',
              description: 'Volunteer motivation statement',
              example: 'I am passionate about environmental conservation and have 5 years of experience in community organizing. I believe this opportunity aligns perfectly with my skills and values.'
            },
            status: {
              type: 'string',
              enum: ['pending', 'accepted', 'rejected'],
              description: 'Application status',
              default: 'pending',
              example: 'pending'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2025-10-14T10:30:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2025-10-14T15:45:00.000Z'
            }
          },
          example: {
            _id: '507f191e810c19729de860ea',
            opportunity_id: '507f1f77bcf86cd799439011',
            volunteer_id: '507f1f77bcf86cd799439012',
            motivation: 'I am passionate about environmental conservation and have 5 years of experience in community organizing.',
            status: 'pending',
            createdAt: '2025-10-14T10:30:00.000Z',
            updatedAt: '2025-10-14T10:30:00.000Z'
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Error message'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              description: 'Success message'
            },
            data: {
              type: 'object',
              description: 'Response data'
            }
          }
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ]
  },
  apis: [
    './src/api/modules/**/*.routes.ts',
    './src/api/modules/**/*.controller.ts'
  ]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
