// For now, you might not need a schema.
// Only create one if dashboard needs to store something in DB.
// Example schema if you want to store user dashboard preferences:

import mongoose, { Schema, Document } from 'mongoose';

export interface IDashboard extends Document {
  userId: string;
  layout: string; // example: 'grid' or 'list'
}

const DashboardSchema: Schema = new Schema({
  userId: { type: String, required: true },
  layout: { type: String, default: 'grid' }
});

export default mongoose.model<IDashboard>('Dashboard', DashboardSchema);
