import { Request, Response } from 'express';
import {
  createApplicationService,
  getApplicationsByVolunteerService,
  getApplicationsByOpportunityService,
  updateApplicationStatusService,
  getApplicationByIdService
} from './application.service';

// Extend Request interface to include user info from JWT
interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

// POST /api/applications - Create new application (volunteer only)
export const createApplication = async (req: AuthRequest, res: Response) => {
  try {
    const { opportunity_id } = req.body;
    const volunteer_id = req.user?.userId;

    if (!volunteer_id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (req.user?.role !== 'volunteer') {
      return res.status(403).json({
        success: false,
        message: 'Only volunteers can apply to opportunities'
      });
    }

    if (!opportunity_id) {
      return res.status(400).json({
        success: false,
        message: 'Opportunity ID is required'
      });
    }

    const application = await createApplicationService({
      opportunity_id,
      volunteer_id
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });

  } catch (error: any) {
    console.error('Create application error:', error);
    
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// GET /api/applications/volunteer/:id - Get applications by volunteer
export const getApplicationsByVolunteer = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const requestingUserId = req.user?.userId;

    if (!requestingUserId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Volunteers can only view their own applications
    if (req.user?.role === 'volunteer' && id !== requestingUserId) {
      return res.status(403).json({
        success: false,
        message: 'You can only view your own applications'
      });
    }

    const applications = await getApplicationsByVolunteerService(id);

    res.status(200).json({
      success: true,
      message: 'Applications retrieved successfully',
      data: applications
    });

  } catch (error: any) {
    console.error('Get applications by volunteer error:', error);
    
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// GET /api/applications/opportunity/:id - Get applications by opportunity (NGO only)
export const getApplicationsByOpportunity = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const requestingUserId = req.user?.userId;

    if (!requestingUserId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (req.user?.role !== 'ngo') {
      return res.status(403).json({
        success: false,
        message: 'Only NGOs can view opportunity applications'
      });
    }

    // Additional check: Verify NGO owns this opportunity (done in service layer)
    const applications = await getApplicationsByOpportunityService(id);

    res.status(200).json({
      success: true,
      message: 'Applications retrieved successfully',
      data: applications
    });

  } catch (error: any) {
    console.error('Get applications by opportunity error:', error);
    
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// PUT /api/applications/:id/status - Update application status (NGO only)
export const updateApplicationStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const ngoId = req.user?.userId;

    if (!ngoId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (req.user?.role !== 'ngo') {
      return res.status(403).json({
        success: false,
        message: 'Only NGOs can update application status'
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    if (!['pending', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be pending, accepted, or rejected'
      });
    }

    const application = await updateApplicationStatusService(id, { status }, ngoId);

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: application
    });

  } catch (error: any) {
    console.error('Update application status error:', error);
    
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// GET /api/applications/:id - Get application by ID (for verification)
export const getApplicationById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const requestingUserId = req.user?.userId;

    if (!requestingUserId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const application = await getApplicationByIdService(id);

    // Check if user has permission to view this application
    const volunteer = application.volunteer_id as any;
    const opportunity = application.opportunity_id as any;
    
    const isVolunteerOwner = req.user?.role === 'volunteer' && volunteer._id.toString() === requestingUserId;
    const isNGOOwner = req.user?.role === 'ngo' && opportunity.ngo_id.toString() === requestingUserId;

    if (!isVolunteerOwner && !isNGOOwner) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this application'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application retrieved successfully',
      data: application
    });

  } catch (error: any) {
    console.error('Get application by ID error:', error);
    
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};