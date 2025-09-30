import mongoose, { Document, Schema } from 'mongoose';

export interface IVolunteer extends Document {
  userId: mongoose.Types.ObjectId;
  fullName: string;
  age: number;
  phoneNumber: string;
  location: string;
  interestArea: string;
  skills?: string[];
  availability?: string;
  experience?: string;
  createdAt: Date;
  updatedAt: Date;
}

const volunteerSchema = new Schema<IVolunteer>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxlength: [100, 'Full name cannot exceed 100 characters']
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [16, 'Age must be at least 16'],
    max: [100, 'Age must be less than 100']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  interestArea: {
    type: String,
    required: [true, 'Interest area is required'],
    trim: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  availability: {
    type: String,
    trim: true
  },
  experience: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

export default mongoose.model<IVolunteer>('Volunteer', volunteerSchema);
