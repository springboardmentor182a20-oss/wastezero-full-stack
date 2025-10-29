import { Request, Response } from 'express';
import {
  createOpportunityService,
  getAllOpportunitiesService,
  getOpportunityByIdService,
  updateOpportunityService,
  deleteOpportunityService,
  getOpportunitiesByNGOService
} from './opportunity.service';

// POST /api/opportunities - Create new opportunity (NGO only)
export const createOpportunity = async (req: Request, res: Response) => {
  try {
    const { title, description, required_skills, duration, location, time_commitment, contact_email, status } = req.body;
    const ngo_id = req.params.ngoId || req.body.ngo_id;

    const opportunity = await createOpportunityService({
      title,
      description,
      required_skills,
      duration,
      location,
      ngo_id,
      time_commitment,
      contact_email,
      status
    });

    res.status(201).json({
      success: true,
      message: 'Opportunity created successfully',
      data: opportunity
    });

  } catch (error: any) {
    console.error('Create opportunity error:', error);
    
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

// GET /api/opportunities - List all opportunities (with optional filters)
export const getAllOpportunities = async (req: Request, res: Response) => {
  try {
    const { ngo_id, skill, location, duration, status } = req.query;

    // Build filter object
    const filters: any = {};
    
    if (status) filters.status = status;
    if (ngo_id) filters.ngo_id = ngo_id;
    if (location) filters.location = location;
    if (skill) filters.skill = skill;
    if (duration) filters.duration = duration;

    const opportunities = await getAllOpportunitiesService(filters);

    res.status(200).json({
      success: true,
      message: 'Opportunities retrieved successfully',
      data: opportunities,
      count: opportunities.length
    });

  } catch (error: any) {
    console.error('Get opportunities error:', error);
    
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

// GET /api/opportunities/:id - Get single opportunity details
export const getOpportunityById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const opportunity = await getOpportunityByIdService(id);

    res.status(200).json({
      success: true,
      message: 'Opportunity retrieved successfully',
      data: opportunity
    });

  } catch (error: any) {
    console.error('Get opportunity error:', error);
    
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

// PUT /api/opportunities/:id - Update opportunity (NGO only)
export const updateOpportunity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, required_skills, duration, location, status, time_commitment, contact_email } = req.body;

    const opportunity = await updateOpportunityService(id, {
      title,
      description,
      required_skills,
      duration,
      location,
      status,
      time_commitment,
      contact_email
    });

    res.status(200).json({
      success: true,
      message: 'Opportunity updated successfully',
      data: opportunity
    });

  } catch (error: any) {
    console.error('Update opportunity error:', error);
    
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

// DELETE /api/opportunities/:id - Delete opportunity (NGO only)
export const deleteOpportunity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await deleteOpportunityService(id);

    res.status(200).json({
      success: true,
      message: 'Opportunity deleted successfully'
    });

  } catch (error: any) {
    console.error('Delete opportunity error:', error);
    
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

// GET /api/opportunities/ngo/:ngoId - Get opportunities by NGO
export const getOpportunitiesByNGO = async (req: Request, res: Response) => {
  try {
    const { ngoId } = req.params;

    const opportunities = await getOpportunitiesByNGOService(ngoId);

    res.status(200).json({
      success: true,
      message: 'NGO opportunities retrieved successfully',
      data: opportunities,
      count: opportunities.length
    });

  } catch (error: any) {
    console.error('Get NGO opportunities error:', error);
    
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

