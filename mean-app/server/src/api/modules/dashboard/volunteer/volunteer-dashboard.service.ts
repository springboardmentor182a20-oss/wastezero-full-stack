import mongoose from 'mongoose';
import User from '../../user/user.model';
import { Opportunity } from '../../opportunity/opportunity.model';

export interface VolunteerDashboardData {
  volunteerInfo: {
    name: string;
    role: string;
    skills: string[] | null;
    activity: string | null;
  };
  menu: Array<{
    label: string;
    path: string;
  }>;
  findOpportunities: {
    ctaLabel: string;
    action: string;
  };
  opportunities: Array<{
    id: string;
    title: string;
    ngoId: string;
    description: string;
    skills: string[];
    status: string;
    viewAction: string;
  }>;
}

export const getVolunteerDashboardDataService = async (volunteerId: string): Promise<VolunteerDashboardData> => {
  // Validate volunteerId
  if (!mongoose.Types.ObjectId.isValid(volunteerId)) {
    throw { status: 400, message: 'Invalid Volunteer ID' };
  }

  // 1. Fetch volunteer info
  const volunteerData = await User.findOne({ 
    _id: volunteerId, 
    role: 'volunteer' 
  }).select('name role skills availability');

  if (!volunteerData) {
    throw { status: 404, message: 'Volunteer not found' };
  }

  const volunteerInfo = {
    name: volunteerData.name || 'Unknown',
    role: volunteerData.role,
    skills: volunteerData.skills ? volunteerData.skills.split(',').map(skill => skill.trim()) : null,
    activity: volunteerData.availability || null
  };

  // 2. Static menu array
  const menu = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Opportunities", path: "/opportunities" },
    { label: "Messages", path: "/messages" }
  ];

  // 3. Find opportunities CTA
  const findOpportunities = {
    ctaLabel: "Browse All Opportunities",
    action: "/api/opportunities"
  };

  // 4. Fetch open opportunities (last 5)
  const opportunitiesData = await Opportunity.find({ 
    status: 'open' 
  })
  .select('_id title ngo_id description required_skills status')
  .sort({ createdAt: -1 })
  .limit(5)
  .populate('ngo_id', '_id');

  const opportunities = opportunitiesData.map((opp: any) => ({
    id: opp._id.toString(),
    title: opp.title || 'Untitled Opportunity',
    ngoId: opp.ngo_id?._id?.toString() || 'Unknown NGO',
    description: opp.description || 'No description available',
    skills: opp.required_skills || [],
    status: opp.status,
    viewAction: `/api/opportunities/${opp._id}`
  }));

  return {
    volunteerInfo,
    menu,
    findOpportunities,
    opportunities
  };
};