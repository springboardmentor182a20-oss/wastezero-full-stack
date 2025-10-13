import { DashboardService } from './dashboard.service';
import Application from '../applications/applications.model';
import Opportunity from '../opportunities/opportunities.model';

// Mock the Application and Opportunity models
jest.mock('../applications/applications.model');
jest.mock('../opportunities/opportunities.model');

describe('DashboardService', () => {
  let dashboardService: DashboardService;

  beforeEach(() => {
    dashboardService = new DashboardService();
  });

  it('should return applications and opportunities counts and latest items', async () => {
    (Application.countDocuments as jest.Mock).mockResolvedValue(10);
    (Opportunity.countDocuments as jest.Mock).mockResolvedValue(5);
    (Application.find as jest.Mock).mockReturnValue({ sort: () => ({ limit: () => ['App1', 'App2'] }) });
    (Opportunity.find as jest.Mock).mockReturnValue({ sort: () => ({ limit: () => ['Opp1', 'Opp2'] }) });

    const result = await dashboardService.getDashboardData();

    expect(result.applicationsCount).toBe(10);
    expect(result.opportunitiesCount).toBe(5);
    expect(result.latestApplications).toEqual(['App1', 'App2']);
    expect(result.latestOpportunities).toEqual(['Opp1', 'Opp2']);
  });
});
