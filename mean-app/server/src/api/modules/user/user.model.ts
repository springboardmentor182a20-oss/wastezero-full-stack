import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
	name: string;
	email: string;
	password: string;
	role: 'volunteer' | 'ngo';
	is_verified: boolean;
	
	// Common fields
	location?: string;
	bio?: string;
	
	// Volunteer specific fields
	skills?: string;
	availability?: string;
	
	// NGO specific fields
	organizationName?: string;
	organizationDescription?: string;
	website?: string;
	
	createdAt?: Date;
	updatedAt?: Date;
}

const UserSchema: Schema = new Schema<IUser>({
	name: { type: String, required: true },
	email: { type: String, required: true, unique: true },
	password: { type: String, required: true },
	role: { type: String, enum: ['volunteer', 'ngo'], required: true },
	is_verified: { type: Boolean, default: false },
	
	// Common optional fields
	location: { type: String },
	bio: { type: String },
	
	// Volunteer specific fields
	skills: { type: String },
	availability: { type: String },
	
	// NGO specific fields
	organizationName: { type: String },
	organizationDescription: { type: String },
	website: { type: String },
}, { timestamps: true });

const User = mongoose.model<IUser>('User', UserSchema);
export default User;
