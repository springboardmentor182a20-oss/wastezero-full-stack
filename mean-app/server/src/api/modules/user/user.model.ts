import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
	name: string;
	email: string;
	password: string;
	role: 'volunteer' | 'ngo';
	is_verified: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}

const UserSchema: Schema = new Schema<IUser>({
	name: { type: String, required: true },
	email: { type: String, required: true, unique: true },
	password: { type: String, required: true },
	role: { type: String, enum: ['volunteer', 'ngo'], required: true },
	is_verified: { type: Boolean, default: false },
}, { timestamps: true });

const User = mongoose.model<IUser>('User', UserSchema);
export default User;
