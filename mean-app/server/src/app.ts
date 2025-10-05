
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from the .env file in the server directory
dotenv.config({ path: path.join(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import userRoutes from './api/modules/user/user.routes';
import connectDB from './config/db';

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/users', userRoutes);

export default app;
