import mongoose, { Schema, Document } from 'mongoose';

export interface IPendingVerification extends Document {
	name: string;
	email: string;
	password: string; // Will be hashed
	role: 'volunteer' | 'ngo';
	
	// Optional fields
	location?: string;
	bio?: string;
	skills?: string;
	availability?: string;
	organizationName?: string;
	organizationDescription?: string;
	website?: string;
	
	// Verification fields
	verificationToken: string;
	expiresAt: Date;
	createdAt?: Date;
}

const PendingVerificationSchema: Schema = new Schema<IPendingVerification>({
	name: { type: String, required: true },
	email: { type: String, required: true },
	password: { type: String, required: true }, // Will be hashed
	role: { type: String, enum: ['volunteer', 'ngo'], required: true },
	
	// Optional fields
	location: { type: String },
	bio: { type: String },
	skills: { type: String },
	availability: { type: String },
	organizationName: { type: String },
	organizationDescription: { type: String },
	website: { type: String },
	
	// Verification fields
	verificationToken: { type: String, required: true, unique: true },
	expiresAt: { 
		type: Date, 
		required: true,
		default: () => new Date(Date.now() + 5 * 60 * 1000) // 5 minutes from now
	}
}, { 
	timestamps: true,
	// Automatically delete documents when expiresAt is reached
	expireAfterSeconds: 0
});

// Create index for automatic cleanup
PendingVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const PendingVerification = mongoose.model<IPendingVerification>('PendingVerification', PendingVerificationSchema);
export default PendingVerification;