// server/src/models/Opportunity.js
import mongoose from 'mongoose';

/**
 * @desc Schema for embedded applicant data within an opportunity
 */
const applicantEmbeddedSchema = new mongoose.Schema({
  // We use the Volunteer's ID for tracking
  volunteerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Volunteer', 
    required: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true 
  },
  appliedAt: { 
    type: Date, 
    default: Date.now 
  },
  status: { 
    type: String, 
    enum: ['pending', 'interview', 'approved', 'rejected'], 
    default: 'pending' 
  }
}, { _id: false }); // No separate _id for the sub-document

/**
 * @desc Schema for tracking when an opportunity is paused and resumed
 */
const pauseHistorySchema = new mongoose.Schema({
  pausedAt: { 
    type: Date, 
    required: true 
  },
  resumedAt: { 
    type: Date, 
    default: null 
  }
}, { _id: false });

/**
 * @desc Main Opportunity Schema
 */
const opportunitySchema = new mongoose.Schema({
  // ✅ RENAMED: from 'ngo' to 'ngoId'
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ngo',
    required: true
  },
  // ✅ RENAMED: from 'title' to 'opportunityTitle'
  opportunityTitle: {
    type: String,
    required: [true, 'Opportunity title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'deleted'],
    default: 'active'
  },
  // ✅ RENAMED: from 'skillsRequired' to 'requiredSkills'
  requiredSkills: {
    type: [String],
    default: []
  },
  location: {
    type: String,
    required: [true, 'Location is required']
  },
  // ✅ RENAMED: from 'locationType' to 'workType'
  workType: {
    type: String,
    enum: ['remote', 'on-site', 'hybrid'],
    required: [true, 'Location type (workType) is required']
  },
  duration: {
    type: String,
    required: [true, 'Duration is required']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date
  },
  
  // ✅ --- NEW DENORMALIZED FIELDS ---
  
  // ✅ NEW: Count for quick display
  applicantsCount: {
    type: Number,
    default: 0
  },
  // ✅ NEW: Embedded array of applicant info
  applicants: [applicantEmbeddedSchema],

  // ✅ NEW: Field to track soft-deletion time
  deletedAt: {
    type: Date,
    default: null
  },
  // ✅ NEW: Array to track pause/resume history
  pauseHistory: [pauseHistorySchema]
  
}, {
  timestamps: true,
  // ✅ --- IMPORTANT ---
  // This forces MongoDB to use your desired collection name
  collection: 'ngoopportunities'
});

const Opportunity = mongoose.model('Opportunity', opportunitySchema);

export default Opportunity;