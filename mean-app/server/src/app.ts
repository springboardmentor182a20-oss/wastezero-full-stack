
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from the .env file in the server directory
dotenv.config({ path: path.join(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import userRoutes from './api/modules/user/user.routes';
import opportunityRoutes from './api/modules/opportunity/opportunity.routes';
import applicationRoutes from './api/modules/application/application.routes';
import dashboardRoutes from './api/modules/dashboard/dashboard.routes';
import connectDB from './config/db';

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/users', userRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);

export default app;
