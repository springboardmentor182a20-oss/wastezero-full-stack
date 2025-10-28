// server/src/models/VolunteerApplication.js
import mongoose from 'mongoose';

const applicationDetailsSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'interview_scheduled', 'withdrawn', 'completed'],
    default: 'pending',
  },
  motivation: String,
  appliedAt: Date,
  withdrawnAt: Date,
  approvedAt: Date,
  rejectedAt: Date,
  movedToActiveAt: Date,
  completedAt: Date,
  lastUpdatedAt: Date,
}, { _id: false });

const applicationTimelineSchema = new mongoose.Schema({
  status: String,
  timestamp: Date,
  note: { type: String, default: null },
}, { _id: false });

const volunteerInfoSnapshotSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  phone: String,
  location: String,
  skills: [String],
  interests: [String],
  availability: String,
  bio: String,
  profilePictureUrl: String,
}, { _id: false });

const opportunityInfoSnapshotSchema = new mongoose.Schema({
  title: String,
  description: String,
  startDate: Date,
  endDate: Date, // This was already present
  duration: String,
  location: String,
  workType: String,
  ngoName: String,
  ngoType: String,
  ngoEmail: String,
  ngoPhone: String,
}, { _id: false });

const interviewSchema = new mongoose.Schema({
  isScheduled: { type: Boolean, default: false },
  scheduledAt: Date,
  interviewDate: Date,
  interviewTime: String,
  interviewType: {
    type: String,
    // ✅ Changed 'Online' to 'Virtual' to match frontend
    enum: ['In-Person', 'Virtual'], 
    default: 'In-Person',
  },
  notes: String,
}, { _id: false });

const reviewSchema = new mongoose.Schema({
  // ✅ Changed to String enum to match frontend UI
  performanceRating: { 
    type: String, 
    enum: ['Excellent', 'Good', 'Average', null], 
    default: null 
  }, 
  feedback: String,
  hoursCompleted: Number,
  reviewedAt: Date,
}, { _id: false });

// --- NEW SUB-SCHEMAS ---
const ngoTeamContactSchema = new mongoose.Schema({
  name: String,
  email: String,
  position: String
}, { _id: false });

const activeProjectSchema = new mongoose.Schema({
  startedAt: Date,
  endDate: Date,
  totalLearningHours: Number, 
  feedback: String,           
  markCompleteAt: Date,
  ngoTeamContacts: [ngoTeamContactSchema]
}, { _id: false });
// --- END NEW SUB-SCHEMAS ---

const volunteerApplicationSchema = new mongoose.Schema(
  {
    // Relationships
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Volunteer',
      required: true,
    },
    ngoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ngo',
      required: true,
    },
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: true,
    },

    // Schemas
    applicationDetails: applicationDetailsSchema,
    applicationTimeline: [applicationTimelineSchema],
    volunteerInfoSnapshot: volunteerInfoSnapshotSchema,
    opportunityInfoSnapshot: opportunityInfoSnapshotSchema,
    interview: interviewSchema,
    activeProject: activeProjectSchema, 
    review: reviewSchema,
  },
  { timestamps: true } // Adds createdAt and updatedAt
);

// Index for unique applications
volunteerApplicationSchema.index({ volunteerId: 1, opportunityId: 1 }, { unique: true });

// Pre-save hook to initialize defaults
volunteerApplicationSchema.pre('save', function (next) {
  // Set lastUpdatedAt on any change to applicationDetails
  if (this.isModified('applicationDetails')) {
    this.applicationDetails.lastUpdatedAt = new Date();
  }
  
  if (this.isNew) {
    // Initialize nested objects
    this.applicationDetails = this.applicationDetails || {};
    this.interview = this.interview || {};
    this.review = this.review || {};
    this.activeProject = this.activeProject || {}; 
    
    // Set initial appliedAt date
    if (!this.applicationDetails.appliedAt) {
      this.applicationDetails.appliedAt = new Date();
    }
    
    // Initialize timeline
    if (this.applicationTimeline.length === 0) {
      this.applicationTimeline.push({
        status: 'applied',
        timestamp: this.applicationDetails.appliedAt,
      });
    }
  }
  next();
});

const VolunteerApplication = mongoose.model('VolunteerApplication', volunteerApplicationSchema);

export default VolunteerApplication;