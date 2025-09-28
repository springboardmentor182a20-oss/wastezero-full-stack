import mongoose from 'mongoose';
import User from '../../user/user.model';
import { Opportunity } from '../../opportunity/opportunity.model';
import Application from '../../application/application.model';

export interface NgoDashboardData {
  organizationInfo: {
    organization_name: string;
    organization_description: string;
    website_url: string | null;
  };
  menu: Array<{
    label: string;
    path: string;
  }>;
  overview: {
    activeOpportunities: number;
    applications: number;
    activeVolunteers: number;
    pendingApplications: number;
  };
  recentApplications: Array<{
    _id: string;
    volunteer: {
      name: string;
      bio: string;
    };
    opportunity: {
      title: string;
    };
    status: string;
    createdAt: Date;
  }>;
  quickActions: Array<{
    label: string;
    method: string;
    endpoint: string;
  }>;
}

export const getNgoDashboardDataService = async (ngoId: string): Promise<NgoDashboardData> => {
  // Validate ngoId
  if (!mongoose.Types.ObjectId.isValid(ngoId)) {
    throw { status: 400, message: 'Invalid NGO ID' };
  }

  // 1. Fetch organization info
  const organizationData = await User.findOne({ 
    _id: ngoId, 
    role: 'ngo' 
  }).select('organizationName organizationDescription website');

  if (!organizationData) {
    throw { status: 404, message: 'NGO not found' };
  }

  const organizationInfo = {
    organization_name: organizationData.organizationName || 'Not specified',
    organization_description: organizationData.organizationDescription || 'No description available',
    website_url: organizationData.website || null
  };

  // 2. Static menu array
  const menu = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Opportunities", path: "/opportunities" },
    { label: "Applications", path: "/applications" },
    { label: "Messages", path: "/messages" }
  ];

  // Get all opportunities for this NGO
  const ngoOpportunities = await Opportunity.find({ ngo_id: ngoId }).select('_id status');
  const opportunityIds = ngoOpportunities.map(opp => opp._id);

  // 3. Overview calculations
  // Active opportunities count
  const activeOpportunities = ngoOpportunities.filter(opp => opp.status === 'open').length;

  // Total applications count for NGO's opportunities
  const applications = await Application.countDocuments({
    opportunity_id: { $in: opportunityIds }
  });

  // Active volunteers count (distinct volunteer_id where status = "accepted")
  const activeVolunteersData = await Application.aggregate([
    {
      $match: {
        opportunity_id: { $in: opportunityIds },
        status: 'accepted'
      }
    },
    {
      $group: {
        _id: '$volunteer_id'
      }
    },
    {
      $count: 'uniqueVolunteers'
    }
  ]);
  const activeVolunteers = activeVolunteersData.length > 0 ? activeVolunteersData[0].uniqueVolunteers : 0;

  // Pending applications count
  const pendingApplications = await Application.countDocuments({
    opportunity_id: { $in: opportunityIds },
    status: 'pending'
  });

  const overview = {
    activeOpportunities,
    applications,
    activeVolunteers,
    pendingApplications
  };

  // 4. Recent applications (last 5)
  const recentApplicationsData = await Application.find({
    opportunity_id: { $in: opportunityIds }
  })
  .populate('volunteer_id', 'name bio')
  .populate('opportunity_id', 'title')
  .sort({ createdAt: -1 })
  .limit(5);

  const recentApplications = recentApplicationsData.map((app: any) => ({
    _id: app._id,
    volunteer: {
      name: app.volunteer_id?.name || 'Unknown',
      bio: app.volunteer_id?.bio || 'No bio available'
    },
    opportunity: {
      title: app.opportunity_id?.title || 'Unknown Opportunity'
    },
    status: app.status,
    createdAt: app.createdAt
  }));

  // 5. Quick Actions - static array with real API endpoints
  const quickActions = [
    { label: "Create Opportunity", method: "POST", endpoint: "/api/opportunities" },
    { label: "View Messages", method: "GET", endpoint: `/api/messages/${ngoId}` }
  ];

  return {
    organizationInfo,
    menu,
    overview,
    recentApplications,
    quickActions
  };
};