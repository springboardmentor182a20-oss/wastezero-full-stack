import { DashboardService } from './dashboard.service';

jest.mock('../applications/applications.model', () => ({
  __esModule: true,
  default: {
    countDocuments: jest.fn().mockResolvedValue(10),
    find: jest.fn(() => ({
      sort: jest.fn(() => ({
        limit: jest.fn().mockResolvedValue([{ id: 1 }, { id: 2 }])
      }))
    }))
  }
}));
jest.mock('../opportunities/opportunities.model', () => ({
  __esModule: true,
  default: {
    countDocuments: jest.fn().mockResolvedValue(5),
    find: jest.fn(() => ({
      sort: jest.fn(() => ({
        limit: jest.fn().mockResolvedValue([{ id: 'a' }, { id: 'b' }])
      }))
    }))
  }
}));

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(() => {
    service = new DashboardService();
  });

  it('should return dashboard data with counts and latest items', async () => {
    const data = await service.getDashboardData();
    expect(data.applicationsCount).toBe(10);
    expect(data.opportunitiesCount).toBe(5);
    expect(data.latestApplications).toEqual([{ id: 1 }, { id: 2 }]);
    expect(data.latestOpportunities).toEqual([{ id: 'a' }, { id: 'b' }]);
  });
});
