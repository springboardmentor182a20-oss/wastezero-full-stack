import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<INGO, {}, {}, {}, mongoose.Document<unknown, {}, INGO, {}, {}> & INGO & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=NGO.d.ts.map