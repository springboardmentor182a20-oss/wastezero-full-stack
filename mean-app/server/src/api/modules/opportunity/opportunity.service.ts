import mongoose from 'mongoose';
import { Opportunity } from './opportunity.model';
import User from '../user/user.model';

export interface CreateOpportunityPayload {
  title: string;
  description: string;
  required_skills: string | string[];
  duration: string;
  location: string;
  ngo_id: string;
  time_commitment?: string;
  contact_email?: string;
  status?: string;
}

export interface UpdateOpportunityPayload {
  title?: string;
  description?: string;
  required_skills?: string | string[];
  duration?: string;
  location?: string;
  time_commitment?: string;
  contact_email?: string;
  status?: string;
}

// Create new opportunity (NGO only)
export const createOpportunityService = async (payload: CreateOpportunityPayload) => {
  const { title, description, required_skills, duration, location, ngo_id, time_commitment, contact_email, status } = payload;

  // Validate required fields
  if (!title || !description || !required_skills || !duration || !location || !ngo_id) {
    throw { status: 400, message: 'All fields are required: title, description, required_skills, duration, location, ngo_id' };
  }

  // Validate NGO ID format
  if (!mongoose.Types.ObjectId.isValid(ngo_id)) {
    throw { status: 400, message: 'Invalid NGO ID format' };
  }

  // Verify NGO exists and has correct role
  const ngo = await User.findById(ngo_id);
  if (!ngo) {
    throw { status: 404, message: 'NGO not found' };
  }

  if (ngo.role !== 'ngo') {
    throw { status: 403, message: 'Only NGOs can create opportunities' };
  }

  // Create opportunity
  const opportunity = new Opportunity({
    ngo_id,
    title,
    description,
    required_skills: Array.isArray(required_skills) ? required_skills : [required_skills],
    duration,
    location,
    time_commitment,
    contact_email,
    status: status || 'open'
  });

  await opportunity.save();

  // Populate NGO details for response
  await opportunity.populate('ngo_id', 'name organizationName email');

  return opportunity;
};

// Get all opportunities with optional filters
export const getAllOpportunitiesService = async (filters: any = {}) => {
  const query: any = {};

  // Apply filters if provided
  if (filters.status) {
    query.status = filters.status;
  }
  if (filters.location) {
    query.location = { $regex: filters.location, $options: 'i' };
  }
  if (filters.ngo_id) {
    if (!mongoose.Types.ObjectId.isValid(filters.ngo_id)) {
      throw { status: 400, message: 'Invalid NGO ID format' };
    }
    query.ngo_id = filters.ngo_id;
  }

  const opportunities = await Opportunity.find(query)
    .populate('ngo_id', 'name organizationName email location')
    .sort({ createdAt: -1 });

  return opportunities;
};

// Get opportunity by ID
export const getOpportunityByIdService = async (opportunityId: string) => {
  if (!mongoose.Types.ObjectId.isValid(opportunityId)) {
    throw { status: 400, message: 'Invalid opportunity ID format' };
  }

  const opportunity = await Opportunity.findById(opportunityId)
    .populate('ngo_id', 'name organizationName email location website');

  if (!opportunity) {
    throw { status: 404, message: 'Opportunity not found' };
  }

  return opportunity;
};

// Update opportunity (NGO only)
export const updateOpportunityService = async (
  opportunityId: string, 
  payload: UpdateOpportunityPayload, 
  ngoId?: string
) => {
  if (!mongoose.Types.ObjectId.isValid(opportunityId)) {
    throw { status: 400, message: 'Invalid opportunity ID format' };
  }

  // Find opportunity
  const opportunity = await Opportunity.findById(opportunityId);
  if (!opportunity) {
    throw { status: 404, message: 'Opportunity not found' };
  }

  // Check if NGO owns this opportunity (if ngoId provided for authorization)
  if (ngoId && opportunity.ngo_id.toString() !== ngoId) {
    throw { status: 403, message: 'You can only update your own opportunities' };
  }

  // Update fields
  const updateData: any = {};
  if (payload.title) updateData.title = payload.title;
  if (payload.description) updateData.description = payload.description;
  if (payload.required_skills) {
    updateData.required_skills = Array.isArray(payload.required_skills) 
      ? payload.required_skills 
      : [payload.required_skills];
  }
  if (payload.duration) updateData.duration = payload.duration;
  if (payload.location) updateData.location = payload.location;
  if (payload.time_commitment) updateData.time_commitment = payload.time_commitment;
  if (payload.contact_email) updateData.contact_email = payload.contact_email;
  if (payload.status) updateData.status = payload.status;

  // Update opportunity
  const updatedOpportunity = await Opportunity.findByIdAndUpdate(
    opportunityId,
    updateData,
    { new: true, runValidators: true }
  ).populate('ngo_id', 'name organizationName email');

  return updatedOpportunity;
};

// Delete opportunity (NGO only)
export const deleteOpportunityService = async (opportunityId: string, ngoId?: string) => {
  if (!mongoose.Types.ObjectId.isValid(opportunityId)) {
    throw { status: 400, message: 'Invalid opportunity ID format' };
  }

  // Find opportunity
  const opportunity = await Opportunity.findById(opportunityId);
  if (!opportunity) {
    throw { status: 404, message: 'Opportunity not found' };
  }

  // Check if NGO owns this opportunity (if ngoId provided for authorization)
  if (ngoId && opportunity.ngo_id.toString() !== ngoId) {
    throw { status: 403, message: 'You can only delete your own opportunities' };
  }

  // Delete opportunity
  await Opportunity.findByIdAndDelete(opportunityId);

  return { message: 'Opportunity deleted successfully' };
};

// Get opportunities by NGO ID
export const getOpportunitiesByNGOService = async (ngoId: string) => {
  if (!mongoose.Types.ObjectId.isValid(ngoId)) {
    throw { status: 400, message: 'Invalid NGO ID format' };
  }

  // Verify NGO exists
  const ngo = await User.findById(ngoId);
  if (!ngo || ngo.role !== 'ngo') {
    throw { status: 404, message: 'NGO not found' };
  }

  const opportunities = await Opportunity.find({ ngo_id: ngoId })
    .populate('ngo_id', 'name organizationName email')
    .sort({ createdAt: -1 });

  return opportunities;
};