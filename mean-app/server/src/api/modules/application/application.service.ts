import Application from './application.model';
import { Opportunity } from '../opportunity/opportunity.model';
import User from '../user/user.model';
import mongoose from 'mongoose';

export interface CreateApplicationPayload {
  opportunity_id: string;
  volunteer_id: string;
}

export interface UpdateApplicationStatusPayload {
  status: 'pending' | 'accepted' | 'rejected';
}

// Create new application (prevent duplicates)
export const createApplicationService = async (payload: CreateApplicationPayload) => {
  const { opportunity_id, volunteer_id } = payload;

  // Validate ObjectIds
  if (!mongoose.Types.ObjectId.isValid(opportunity_id) || !mongoose.Types.ObjectId.isValid(volunteer_id)) {
    throw { status: 400, message: 'Invalid opportunity or volunteer ID' };
  }

  // Check if opportunity exists and is open
  const opportunity = await Opportunity.findById(opportunity_id);
  if (!opportunity) {
    throw { status: 404, message: 'Opportunity not found' };
  }

  if (opportunity.status !== 'open') {
    throw { status: 400, message: 'This opportunity is no longer accepting applications' };
  }

  // Check if volunteer exists and has correct role
  const volunteer = await User.findById(volunteer_id);
  if (!volunteer) {
    throw { status: 404, message: 'Volunteer not found' };
  }

  if (volunteer.role !== 'volunteer') {
    throw { status: 403, message: 'Only volunteers can apply to opportunities' };
  }

  // Check for duplicate application
  const existingApplication = await Application.findOne({
    opportunity_id,
    volunteer_id
  });

  if (existingApplication) {
    throw { status: 409, message: 'You have already applied to this opportunity' };
  }

  // Create application
  const application = new Application({
    opportunity_id,
    volunteer_id,
    status: 'pending'
  });

  await application.save();

  // Populate the application with opportunity and volunteer details
  const populatedApplication = await Application.findById(application._id)
    .populate('opportunity_id', 'title description location duration')
    .populate('volunteer_id', 'name email skills');

  return populatedApplication;
};

// Get applications by volunteer ID
export const getApplicationsByVolunteerService = async (volunteerId: string) => {
  if (!mongoose.Types.ObjectId.isValid(volunteerId)) {
    throw { status: 400, message: 'Invalid volunteer ID' };
  }

  const applications = await Application.find({ volunteer_id: volunteerId })
    .populate('opportunity_id', 'title description location duration status ngo_id')
    .populate({
      path: 'opportunity_id',
      populate: {
        path: 'ngo_id',
        select: 'name organizationName email'
      }
    })
    .sort({ createdAt: -1 });

  return applications;
};

// Get applications by opportunity ID
export const getApplicationsByOpportunityService = async (opportunityId: string) => {
  if (!mongoose.Types.ObjectId.isValid(opportunityId)) {
    throw { status: 400, message: 'Invalid opportunity ID' };
  }

  // Check if opportunity exists
  const opportunity = await Opportunity.findById(opportunityId);
  if (!opportunity) {
    throw { status: 404, message: 'Opportunity not found' };
  }

  const applications = await Application.find({ opportunity_id: opportunityId })
    .populate('volunteer_id', 'name email skills bio location')
    .sort({ createdAt: -1 });

  return applications;
};

// Update application status
export const updateApplicationStatusService = async (
  applicationId: string, 
  payload: UpdateApplicationStatusPayload,
  ngoId: string
) => {
  const { status } = payload;

  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw { status: 400, message: 'Invalid application ID' };
  }

  // Find application with opportunity details
  const application = await Application.findById(applicationId)
    .populate('opportunity_id', 'ngo_id title');

  if (!application) {
    throw { status: 404, message: 'Application not found' };
  }

  // Check if the NGO owns this opportunity
  const opportunity = application.opportunity_id as any;
  if (opportunity.ngo_id.toString() !== ngoId) {
    throw { status: 403, message: 'You can only update applications for your own opportunities' };
  }

  // Update status
  application.status = status;
  await application.save();

  // Return populated application
  const updatedApplication = await Application.findById(application._id)
    .populate('opportunity_id', 'title description location duration')
    .populate('volunteer_id', 'name email skills bio');

  return updatedApplication;
};

// Get application by ID (for verification purposes)
export const getApplicationByIdService = async (applicationId: string) => {
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw { status: 400, message: 'Invalid application ID' };
  }

  const application = await Application.findById(applicationId)
    .populate('opportunity_id', 'title description location duration ngo_id')
    .populate('volunteer_id', 'name email skills bio');

  if (!application) {
    throw { status: 404, message: 'Application not found' };
  }

  return application;
};