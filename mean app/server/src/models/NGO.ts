import mongoose, { Document, Schema } from 'mongoose';

export interface INGO extends Document {
  userId: mongoose.Types.ObjectId;
  organisationName: string;
  location: string;
  description: string;
  contactPersonName: string;
  phoneNumber: string;
  website?: string;
  socialLinks?: string[];
  registrationNumber?: string;
  foundedYear?: number;
  focusAreas?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ngoSchema = new Schema<INGO>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  organisationName: {
    type: String,
    required: [true, 'Organisation name is required'],
    trim: true,
    maxlength: [200, 'Organisation name cannot exceed 200 characters']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  contactPersonName: {
    type: String,
    required: [true, 'Contact person name is required'],
    trim: true,
    maxlength: [100, 'Contact person name cannot exceed 100 characters']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
  },
  website: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please enter a valid website URL']
  },
  socialLinks: [{
    type: String,
    trim: true
  }],
  registrationNumber: {
    type: String,
    trim: true
  },
  foundedYear: {
    type: Number,
    min: [1800, 'Founded year must be after 1800'],
    max: [new Date().getFullYear(), 'Founded year cannot be in the future']
  },
  focusAreas: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

export default mongoose.model<INGO>('NGO', ngoSchema);
