import { Request, Response } from 'express';
import { getVolunteerDashboardDataService } from './volunteer-dashboard.service';

/**
 * Get Volunteer Dashboard Data
 * GET /api/volunteer/dashboard/:volunteerId
 */
export const getVolunteerDashboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const { volunteerId } = req.params;

    // Validate volunteerId parameter
    if (!volunteerId) {
      res.status(400).json({
        success: false,
        message: 'Volunteer ID is required'
      });
      return;
    }

    // Get volunteer dashboard data from service
    const dashboardData = await getVolunteerDashboardDataService(volunteerId);

    res.status(200).json({
      success: true,
      message: 'Volunteer dashboard data retrieved successfully',
      data: dashboardData
    });

  } catch (error: any) {
    console.error('Error in getVolunteerDashboard:', error);
    
    // Handle service-level errors
    if (error.status) {
      res.status(error.status).json({
        success: false,
        message: error.message
      });
      return;
    }

    // Handle unexpected errors
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching volunteer dashboard data'
    });
  }
};