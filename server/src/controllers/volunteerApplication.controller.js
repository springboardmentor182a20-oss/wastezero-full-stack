// server/src/controllers/volunteerApplication.controller.js

import VolunteerApplication from '../models/VolunteerApplication.js';
import Opportunity from '../models/Opportunity.js';
import Volunteer from '../models/Volunteer.js';
import Ngo from '../models/Ngo.js';

/**
 * Helper function to create snapshots
 */
const createSnapshots = async (volunteerId, oppId) => {
  const volunteer = await Volunteer.findById(volunteerId).select('firstName lastName email profile preferences');
  const opportunity = await Opportunity.findById(oppId).select('ngoId opportunityTitle description startDate endDate duration location workType');
  const ngo = await Ngo.findById(opportunity.ngoId).select('ngoName ngoType profile');
  
  if (!volunteer || !opportunity || !ngo) {
    throw new Error('Required data not found');
  }

  const volunteerInfoSnapshot = {
    firstName: volunteer.firstName,
    lastName: volunteer.lastName,
    email: volunteer.email,
    phone: volunteer.profile?.phone,
    location: volunteer.profile?.location,
    skills: volunteer.profile?.skills,
    interests: volunteer.profile?.interests,
    availability: volunteer.preferences?.availability,
    bio: volunteer.profile?.bio,
    profilePictureUrl: volunteer.profile?.profilePictureUrl,
  };

  const opportunityInfoSnapshot = {
    title: opportunity.opportunityTitle,
    description: opportunity.description,
    startDate: opportunity.startDate,
    endDate: opportunity.endDate,
    duration: opportunity.duration,
    location: opportunity.location,
    workType: opportunity.workType,
    ngoName: ngo.ngoName,
    ngoType: ngo.ngoType,
    ngoEmail: ngo.profile?.contactEmail,
    ngoPhone: ngo.profile?.contactPhone,
  };
  
  return { volunteerInfoSnapshot, opportunityInfoSnapshot, ngoId: ngo._id };
};


/**
 * @desc     Volunteer applies to an opportunity
 * @route    POST /api/opportunities/:oppId/apply
 * @access   Private (Volunteer)
 */
export const applyToOpportunity = async (req, res) => {
  try {
    const volunteerId = req.user._id || req.user.id;
    const { oppId } = req.params;
    const { motivation } = req.body;

    const existingApplication = await VolunteerApplication.findOne({
      volunteerId: volunteerId,
      opportunityId: oppId,
    });

    // 1. Check if re-applying
    if (existingApplication) {
      if (existingApplication.applicationDetails.status !== 'withdrawn') {
        return res.status(400).json({ message: 'You have already applied' });
      }

      // Re-applying to a withdrawn application
      const { volunteerInfoSnapshot, opportunityInfoSnapshot } = await createSnapshots(volunteerId, oppId);

      existingApplication.applicationDetails = {
        status: 'pending',
        motivation: motivation || '',
        appliedAt: new Date(),
        withdrawnAt: null,
        approvedAt: null,
        rejectedAt: null,
        movedToActiveAt: null,
        completedAt: null,
      };
      
      existingApplication.volunteerInfoSnapshot = volunteerInfoSnapshot;
      existingApplication.opportunityInfoSnapshot = opportunityInfoSnapshot;
      
      // Clear old interview/review/activeProject
      existingApplication.interview = { isScheduled: false };
      existingApplication.review = { performanceRating: null, feedback: '', hoursCompleted: null };
      existingApplication.activeProject = {}; 
      
      // Reset timeline
      existingApplication.applicationTimeline = [{
        status: 'applied',
        timestamp: existingApplication.applicationDetails.appliedAt,
      }];
      
      const updatedApplication = await existingApplication.save();
      
      // ✅ FIX: Increment applicantsCount when re-submitting an application
      await Opportunity.findByIdAndUpdate(oppId, { $inc: { applicantsCount: 1 } }).exec();

      return res.status(200).json({ message: 'Application re-submitted successfully', application: updatedApplication });
    }

    // 2. Create new application
    const { volunteerInfoSnapshot, opportunityInfoSnapshot, ngoId } = await createSnapshots(volunteerId, oppId);

    const newApplication = new VolunteerApplication({
      volunteerId,
      opportunityId: oppId,
      ngoId: ngoId,
      applicationDetails: {
        status: 'pending',
        motivation: motivation || '',
        appliedAt: new Date(),
      },
      applicationTimeline: [{
        status: 'applied',
        timestamp: new Date(),
      }],
      volunteerInfoSnapshot,
      opportunityInfoSnapshot,
      interview: { isScheduled: false },
      review: { performanceRating: null, feedback: '', hoursCompleted: null },
      activeProject: {}, 
    });

    await newApplication.save();
    
    // ✅ FIX: Increment applicantsCount for a new application
    await Opportunity.findByIdAndUpdate(oppId, { $inc: { applicantsCount: 1 } }).exec();

    res.status(201).json({ message: 'Application submitted successfully', application: newApplication });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already applied for this opportunity.' });
    }
    console.error('Error applying to opportunity:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc     NGO gets all applications for their organization
 * @route    GET /api/applications/ngo
 * @access   Private (NGO)
 */
export const getNgoApplications = async (req, res) => {
  try {
    const ngoId = req.user._id || req.user.id;
    
    // Data is snapshotted, no population needed
    const applications = await VolunteerApplication.find({ ngoId: ngoId })
      .sort({ 'applicationDetails.appliedAt': -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error('Error getting NGO applications:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc     NGO updates an application's status (Approve, Reject, Complete)
 * @route    PATCH /api/applications/:appId/status
 * @access   Private (NGO)
 */
export const updateApplicationStatus = async (req, res) => {
  try {
    const ngoId = req.user._id || req.user.id;
    const { appId } = req.params;
    const { status } = req.body; // 'approved', 'rejected', 'pending', 'completed'

    // ✅ ADDED 'completed' to the valid statuses
    if (!['approved', 'rejected', 'pending', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const application = await VolunteerApplication.findOne({ _id: appId, ngoId: ngoId });

    if (!application) {
      return res.status(404).json({ message: 'Application not found or you do not have permission' });
    }
    
    const now = new Date();
    application.applicationDetails.status = status;
    
    if (status === 'approved') {
      application.applicationDetails.approvedAt = now;
      application.applicationDetails.rejectedAt = null;
      application.applicationDetails.completedAt = null;
      application.applicationDetails.movedToActiveAt = now;

      // 🔽 --- POPULATE activeProject ON APPROVAL --- 🔽
      const ngo = await Ngo.findById(ngoId).select('team');
      const teamContacts = ngo.team.map(member => ({
        name: member.fullName,
        email: member.email,
        position: member.role
      }));
      
      application.activeProject = {
        startedAt: application.opportunityInfoSnapshot.startDate || now,
        endDate: application.opportunityInfoSnapshot.endDate,
        ngoTeamContacts: teamContacts,
        totalLearningHours: null, 
        feedback: null,
        markCompleteAt: null,
      };
      // 🔼 --- END activeProject POPULATION --- 🔼

    } else if (status === 'rejected') {
      application.applicationDetails.rejectedAt = now;
      application.applicationDetails.approvedAt = null;
      application.applicationDetails.completedAt = null;
      application.activeProject = {}; // Clear active project details if rejected
    
    // ✅ ADDED 'completed' status logic
    } else if (status === 'completed') {
      application.applicationDetails.completedAt = now;
      if (application.activeProject) {
        application.activeProject.markCompleteAt = now;
      }
    }
    
    // Add to timeline
    application.applicationTimeline.push({ status: status, timestamp: now });

    const updatedApplication = await application.save();

    res.status(200).json({ message: 'Status updated', application: updatedApplication });
  } catch (error) {
    console.error('Error updating status:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc     NGO schedules an interview
 * @route    PATCH /api/applications/:appId/interview
 * @access   Private (NGO)
 */
export const scheduleInterview = async (req, res) => {
  try {
    const ngoId = req.user._id || req.user.id;
    const { appId } = req.params;
    const { date, time, type, notes } = req.body;

    const application = await VolunteerApplication.findOne({ _id: appId, ngoId: ngoId });

    if (!application) {
      return res.status(404).json({ message: 'Application not found or you do not have permission' });
    }
    
    const now = new Date();
    // Update application status and interview details
    application.applicationDetails.status = 'interview_scheduled'; // This status is correct
    application.interview = {
      isScheduled: true,
      scheduledAt: now,
      interviewDate: date,
      interviewTime: time,
      interviewType: type,
      notes: notes,
    };
    
    // Add to timeline
    application.applicationTimeline.push({
      status: 'interview_scheduled',
      timestamp: now,
      note: `Interview scheduled for ${new Date(date).toLocaleDateString()} at ${time}`
    });

    const updatedApplication = await application.save();

    res.status(200).json({ message: 'Interview scheduled', application: updatedApplication });
  } catch (error) {
    console.error('Error scheduling interview:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc     NGO updates an application's details (review, hours, feedback)
 * @route    PATCH /api/applications/:appId/details
 * @access   Private (NGO)
 */
export const updateApplicationDetails = async (req, res) => {
  try {
    const ngoId = req.user._id || req.user.id;
    const { appId } = req.params;
    const { rating, feedback, hours } = req.body;

    const application = await VolunteerApplication.findOne({ _id: appId, ngoId: ngoId });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.review.performanceRating = rating;
    application.review.feedback = feedback;
    application.review.hoursCompleted = hours;
    application.review.reviewedAt = new Date();
    // Note: This function does NOT change the application status.
    // This is correct per the new user flow.

    const updatedApplication = await application.save();

    res.status(200).json({ message: 'Application details updated', application: updatedApplication });
  } catch (error) {
    console.error('Error updating application details:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc     Volunteer gets all their applications
 * @route    GET /api/applications/volunteer
 * @access   Private (Volunteer)
 */
export const getVolunteerApplications = async (req, res) => {
  try {
    const volunteerId = req.user._id || req.user.id;

    // No population needed, data is snapshotted
    const applications = await VolunteerApplication.find({ volunteerId: volunteerId })
      .sort({ 'applicationDetails.appliedAt': -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error('Error getting volunteer applications:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc     Volunteer gets their applied opportunity IDs (for hiding from explore)
 * @route    GET /api/applications/volunteer/ids
 * @access   Private (Volunteer)
 */
export const getVolunteerApplicationIds = async (req, res) => {
  try {
    const volunteerId = req.user._id || req.user.id;
    
    const applications = await VolunteerApplication.find({ 
      volunteerId: volunteerId,
      'applicationDetails.status': { $nin: ['withdrawn'] } // Only active applications
    }).select('opportunityId');
    
    res.status(200).json(applications.map(app => app.opportunityId));
  } catch (error) {
    console.error('Error getting volunteer application IDs:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc     Volunteer withdraws an application
 * @route    DELETE /api/applications/:appId
 * @access   Private (Volunteer)
 */
export const withdrawApplication = async (req, res) => {
  try {
    const volunteerId = req.user._id || req.user.id;
    const { appId } = req.params;

    const application = await VolunteerApplication.findOne({
      _id: appId,
      volunteerId: volunteerId,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    // Check if already withdrawn
    if (application.applicationDetails.status === 'withdrawn') {
      return res.status(400).json({ message: 'Application already withdrawn' });
    }
    
    const now = new Date();
    application.applicationDetails.status = 'withdrawn';
    application.applicationDetails.withdrawnAt = now;
    
    // Add to timeline
    application.applicationTimeline.push({ status: 'withdrawn', timestamp: now });
    
    await application.save();

    // ✅ FIX: Decrement applicantsCount on the Opportunity when withdrawn
    await Opportunity.findByIdAndUpdate(application.opportunityId, { $inc: { applicantsCount: -1 } }).exec();

    res.status(200).json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    console.error('Error withdrawing application:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc     Volunteer marks their active project as complete
 * @route    PATCH /api/applications/volunteer/:appId/complete
 * @access   Private (Volunteer)
 */
export const markProjectComplete = async (req, res) => {
  try {
    const volunteerId = req.user._id || req.user.id;
    const { appId } = req.params;
    const { feedback, learningHours } = req.body; // Allow volunteer to submit feedback

    const application = await VolunteerApplication.findOne({
      _id: appId,
      volunteerId: volunteerId,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.applicationDetails.status !== 'approved') {
      return res.status(400).json({ message: 'Only approved projects can be marked as complete.' });
    }

    const now = new Date();
    application.applicationDetails.status = 'completed';
    application.applicationDetails.completedAt = now;
    
    application.activeProject.markCompleteAt = now;
    application.activeProject.feedback = feedback || application.activeProject.feedback; // Update feedback
    application.activeProject.totalLearningHours = learningHours || application.activeProject.totalLearningHours; // Update hours

    // Add to timeline
    application.applicationTimeline.push({
      status: 'completed',
      timestamp: now,
      note: 'Volunteer marked as complete.'
    });

    const updatedApplication = await application.save();
    res.status(200).json({ message: 'Project marked as complete', application: updatedApplication });

  } catch (error) {
    console.error('Error marking project complete:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// 🔽 --- NEW FUNCTION FOR NGO DASHBOARD STATS --- 🔽
/**
 * @desc     NGO gets key statistics for the dashboard
 * @route    GET /api/applications/ngo/stats
 * @access   Private (NGO)
 */
export const getNgoDashboardStats = async (req, res) => {
  try {
    const ngoId = req.user._id || req.user.id;

    // 1. Total Applications (Pending)
    const pendingApplications = await VolunteerApplication.countDocuments({
      ngoId: ngoId,
      'applicationDetails.status': 'pending',
    });

    // 2. Applications in Interview Stage
    const interviewApplications = await VolunteerApplication.countDocuments({
      ngoId: ngoId,
      'applicationDetails.status': 'interview_scheduled',
    });

    // 3. Active Volunteers (Approved applications)
    const activeVolunteers = await VolunteerApplication.countDocuments({
      ngoId: ngoId,
      'applicationDetails.status': 'approved',
    });

    // 4. Past Volunteers (Completed projects)
    const pastVolunteers = await VolunteerApplication.countDocuments({
      ngoId: ngoId,
      'applicationDetails.status': 'completed',
    });

    res.status(200).json({
      pendingApplications,
      interviewApplications,
      activeVolunteers,
      pastVolunteers,
    });
  } catch (error) {
    console.error('Error getting NGO dashboard stats:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};
// 🔼 --- END NEW FUNCTION --- 🔼