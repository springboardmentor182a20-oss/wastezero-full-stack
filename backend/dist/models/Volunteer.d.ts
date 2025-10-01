import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IVolunteer, {}, {}, {}, mongoose.Document<unknown, {}, IVolunteer, {}, {}> & IVolunteer & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Volunteer.d.ts.map