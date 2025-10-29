import Application from '../applications/applications.model';
import Opportunity from '../opportunities/opportunities.model';

export class DashboardService {
  async getDashboardData() {
    // Example: count applications and opportunities
    const applicationsCount = await Application.countDocuments();
    const opportunitiesCount = await Opportunity.countDocuments();

    // Example: latest 5 applications
    const latestApplications = await Application.find().sort({ createdAt: -1 }).limit(5);

    // Example: latest 5 opportunities
    const latestOpportunities = await Opportunity.find().sort({ createdAt: -1 }).limit(5);

    return {
      applicationsCount,
      opportunitiesCount,
      latestApplications,
      latestOpportunities
    };
  }
}

