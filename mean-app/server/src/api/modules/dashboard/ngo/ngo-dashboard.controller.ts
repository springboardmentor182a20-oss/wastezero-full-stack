import { Request, Response } from 'express';
import { getNgoDashboardDataService } from './ngo-dashboard.service';

/**
 * Get NGO Dashboard Data
 * GET /api/dashboard/ngo/:ngoId
 */
export const getNGODashboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const { ngoId } = req.params;

    // Validate ngoId parameter
    if (!ngoId) {
      res.status(400).json({
        success: false,
        message: 'NGO ID is required'
      });
      return;
    }

    // Get NGO dashboard data from service
    const dashboardData = await getNgoDashboardDataService(ngoId);

    res.status(200).json({
      success: true,
      message: 'NGO dashboard data retrieved successfully',
      data: dashboardData
    });

  } catch (error: any) {
    console.error('Error in getNGODashboard:', error);
    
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
      message: 'Internal server error while fetching NGO dashboard data'
    });
  }
};