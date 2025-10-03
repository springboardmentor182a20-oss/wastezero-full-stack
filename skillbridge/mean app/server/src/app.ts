import express from 'express';
import mongoose from 'mongoose';
import opportunityRoutes from './api/modules/opportunities/routes/opportunity.routes';

const app = express();

app.use(express.json());

// Connect to MongoDB (update URI as needed)
mongoose.connect('mongodb://localhost:27017/skillbridge', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
} as any)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// API routes
app.use('/api/opportunities', opportunityRoutes);

export default app;
