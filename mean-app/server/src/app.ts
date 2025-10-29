
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from the .env file in the server directory
dotenv.config({ path: path.join(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';
import userRoutes from './api/modules/user/user.routes';
import opportunityRoutes from './api/modules/opportunity/opportunity.routes';
import applicationRoutes from './api/modules/application/application.routes';
import dashboardRoutes from './api/modules/dashboard/dashboard.routes';
import messageRoutes from './api/modules/message/message.routes';
import chatRoutes from './api/modules/chat/chat.routes';
import connectDB from './config/db';

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Swagger API Documentation with custom styling
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: `
    /* ========== Global Styles ========== */
    .swagger-ui { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    
    /* Remove default topbar */
    .swagger-ui .topbar { 
      display: none; 
    }
    
    /* ========== Info Section ========== */
    .swagger-ui .info { 
      margin: 50px 0 30px 0; 
    }
    
    .swagger-ui .info .title { 
      font-size: 42px;
      color: #2c3e50;
      font-weight: 800;
      margin-bottom: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .swagger-ui .info .description { 
      font-size: 16px;
      line-height: 1.8;
      color: #34495e;
      max-width: 900px;
    }
    
    .swagger-ui .info .description h1 {
      font-size: 28px;
      color: #2c3e50;
      font-weight: 700;
      margin-top: 30px;
      margin-bottom: 15px;
    }
    
    .swagger-ui .info .description h2 {
      font-size: 22px;
      color: #34495e;
      font-weight: 600;
      margin-top: 25px;
      margin-bottom: 12px;
    }
    
    .swagger-ui .info .description h3 {
      font-size: 18px;
      color: #4a5568;
      font-weight: 600;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    
    .swagger-ui .info .description code {
      background: #f7fafc;
      border: 1px solid #e2e8f0;
      padding: 2px 8px;
      border-radius: 4px;
      color: #e74c3c;
      font-family: 'Courier New', monospace;
      font-size: 14px;
    }
    
    .swagger-ui .info .description pre {
      background: #2d3748;
      color: #e2e8f0;
      padding: 20px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 15px 0;
    }
    
    .swagger-ui .info .description pre code {
      background: transparent;
      border: none;
      color: #68d391;
      padding: 0;
    }
    
    /* ========== Scheme Container ========== */
    .swagger-ui .scheme-container { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 25px;
      border-radius: 8px;
      margin: 30px 0;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }
    
    .swagger-ui .scheme-container .schemes > label {
      color: white;
      font-weight: 600;
    }
    
    /* ========== Authorization Section ========== */
    .swagger-ui .auth-wrapper {
      padding: 20px 0;
    }
    
    .swagger-ui .btn.authorize { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      font-weight: 700;
      padding: 12px 30px;
      border-radius: 25px;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
      transition: all 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 14px;
    }
    
    .swagger-ui .btn.authorize:hover { 
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }
    
    .swagger-ui .btn.authorize svg {
      fill: white;
    }
    
    /* ========== Tags Section ========== */
    .swagger-ui .opblock-tag { 
      font-size: 26px;
      font-weight: 700;
      border-bottom: 3px solid #667eea;
      padding: 15px 20px;
      margin: 30px 0 20px 0;
      background: linear-gradient(90deg, rgba(102, 126, 234, 0.1) 0%, transparent 100%);
      border-radius: 4px 4px 0 0;
      color: #2c3e50;
      transition: all 0.3s ease;
    }
    
    .swagger-ui .opblock-tag:hover {
      background: linear-gradient(90deg, rgba(102, 126, 234, 0.15) 0%, transparent 100%);
      border-bottom-color: #764ba2;
    }
    
    .swagger-ui .opblock-tag-section {
      margin-bottom: 30px;
    }
    
    /* ========== Operation Blocks ========== */
    .swagger-ui .opblock { 
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      margin: 12px 0;
      border: 2px solid;
      transition: all 0.3s ease;
    }
    
    .swagger-ui .opblock:hover {
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
      transform: translateY(-2px);
    }
    
    .swagger-ui .opblock.opblock-post { 
      border-color: #10b981;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(16, 185, 129, 0.1) 100%);
    }
    
    .swagger-ui .opblock.opblock-post .opblock-summary-method {
      background: #10b981;
    }
    
    .swagger-ui .opblock.opblock-get { 
      border-color: #3b82f6;
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(59, 130, 246, 0.1) 100%);
    }
    
    .swagger-ui .opblock.opblock-get .opblock-summary-method {
      background: #3b82f6;
    }
    
    .swagger-ui .opblock.opblock-put { 
      border-color: #f59e0b;
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(245, 158, 11, 0.1) 100%);
    }
    
    .swagger-ui .opblock.opblock-put .opblock-summary-method {
      background: #f59e0b;
    }
    
    .swagger-ui .opblock.opblock-delete { 
      border-color: #ef4444;
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.05) 0%, rgba(239, 68, 68, 0.1) 100%);
    }
    
    .swagger-ui .opblock.opblock-delete .opblock-summary-method {
      background: #ef4444;
    }
    
    .swagger-ui .opblock-summary-method { 
      font-weight: 800;
      min-width: 90px;
      padding: 8px 20px;
      text-align: center;
      border-radius: 6px;
      color: white !important;
      text-transform: uppercase;
      font-size: 13px;
      letter-spacing: 1px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .swagger-ui .opblock-summary-path { 
      font-size: 16px;
      font-weight: 600;
      color: #2c3e50;
      font-family: 'Courier New', monospace;
    }
    
    .swagger-ui .opblock-summary-description {
      font-size: 14px;
      color: #64748b;
      font-weight: 500;
    }
    
    /* ========== Buttons ========== */
    .swagger-ui .btn.execute { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      font-weight: 700;
      padding: 10px 30px;
      border-radius: 6px;
      box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
      transition: all 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .swagger-ui .btn.execute:hover { 
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.5);
    }
    
    .swagger-ui .btn.cancel { 
      background: #e2e8f0;
      color: #2c3e50;
      border: none;
      font-weight: 600;
      padding: 10px 30px;
      border-radius: 6px;
    }
    
    .swagger-ui .btn.cancel:hover {
      background: #cbd5e0;
    }
    
    /* ========== Response Section ========== */
    .swagger-ui .responses-wrapper {
      margin-top: 20px;
    }
    
    .swagger-ui .response-col_status { 
      font-weight: 700;
      font-size: 16px;
    }
    
    .swagger-ui .response.response_current .response-col_status { 
      color: #10b981;
      font-size: 18px;
    }
    
    .swagger-ui .responses-inner {
      padding: 20px;
      background: #f8fafc;
      border-radius: 6px;
    }
    
    .swagger-ui .highlight-code {
      background: #2d3748;
      border-radius: 6px;
      padding: 15px;
    }
    
    .swagger-ui .highlight-code .microlight {
      color: #68d391;
      font-family: 'Courier New', monospace;
    }
    
    /* ========== Tables ========== */
    .swagger-ui table { 
      border-collapse: separate;
      border-spacing: 0;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    
    .swagger-ui table thead tr th { 
      font-weight: 700;
      color: white;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      padding: 15px;
      text-transform: uppercase;
      font-size: 13px;
      letter-spacing: 0.5px;
    }
    
    .swagger-ui table tbody tr td {
      padding: 12px 15px;
      border-bottom: 1px solid #e2e8f0;
    }
    
    .swagger-ui table tbody tr:last-child td {
      border-bottom: none;
    }
    
    .swagger-ui table tbody tr:hover {
      background: #f8fafc;
    }
    
    /* ========== Models Section ========== */
    .swagger-ui .model-box { 
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 8px;
      padding: 20px;
      margin: 15px 0;
      transition: all 0.3s ease;
    }
    
    .swagger-ui .model-box:hover {
      border-color: #667eea;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
    }
    
    .swagger-ui .model-title { 
      font-size: 18px;
      font-weight: 700;
      color: #2c3e50;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 2px solid #667eea;
    }
    
    .swagger-ui .model {
      font-family: 'Courier New', monospace;
    }
    
    .swagger-ui .prop-type {
      color: #667eea;
      font-weight: 600;
    }
    
    .swagger-ui .prop-format {
      color: #64748b;
      font-style: italic;
    }
    
    /* ========== Parameters ========== */
    .swagger-ui .parameters-col_description {
      color: #475569;
      font-size: 14px;
    }
    
    .swagger-ui .parameter__name {
      font-weight: 700;
      color: #2c3e50;
    }
    
    .swagger-ui .parameter__type {
      color: #667eea;
      font-weight: 600;
    }
    
    /* ========== Try it out ========== */
    .swagger-ui .try-out {
      background: #f8fafc;
      padding: 20px;
      border-radius: 8px;
      margin: 15px 0;
    }
    
    .swagger-ui .try-out__btn {
      background: #667eea;
      color: white;
      border: none;
      padding: 8px 20px;
      border-radius: 6px;
      font-weight: 600;
      transition: all 0.3s ease;
    }
    
    .swagger-ui .try-out__btn:hover {
      background: #764ba2;
      transform: translateY(-1px);
    }
    
    /* ========== Loading Animation ========== */
    .swagger-ui .loading-container {
      padding: 40px;
    }
    
    /* ========== Scrollbar ========== */
    .swagger-ui ::-webkit-scrollbar {
      width: 10px;
      height: 10px;
    }
    
    .swagger-ui ::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 10px;
    }
    
    .swagger-ui ::-webkit-scrollbar-thumb {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 10px;
    }
    
    .swagger-ui ::-webkit-scrollbar-thumb:hover {
      background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
    }
  `,
  customSiteTitle: '🌟 SkillBridge API Documentation',
  customfavIcon: 'https://cdn-icons-png.flaticon.com/512/2917/2917995.png'
}));

// Expose Swagger JSON
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/chats', chatRoutes);

export default app;
