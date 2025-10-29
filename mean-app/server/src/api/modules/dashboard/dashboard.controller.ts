import { Request, Response } from 'express';
import { getDashboardDataService } from './dashboard.service';

// GET /api/dashboard/:ngoId - Get NGO dashboard data
export const getNGODashboard = async (req: Request, res: Response) => {
  try {
    const { ngoId } = req.params;

    const dashboardData = await getDashboardDataService(ngoId);

    res.status(200).json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: dashboardData
    });

  } catch (error: any) {
    console.error('Get NGO dashboard error:', error);
    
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