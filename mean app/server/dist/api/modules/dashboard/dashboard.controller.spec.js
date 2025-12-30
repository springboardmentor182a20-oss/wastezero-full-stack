const { getVolunteerDashboard, getNgoDashboard } = require('./dashboard.controller');

jest.mock('mongoose', () => ({
  default: {
    Types: {
      ObjectId: {
        isValid: jest.fn(() => true)
      }
    }
  }
}));
jest.mock('../applications/applications.model', () => ({
  __esModule: true,
  default: {
    countDocuments: jest.fn()
      .mockResolvedValueOnce(3) // totalApplied
      .mockResolvedValueOnce(1) // acceptedCount
      .mockResolvedValueOnce(2) // pendingCount
      .mockResolvedValueOnce(10) // totalApplications
      .mockResolvedValueOnce(4) // acceptedCount (NGO)
      .mockResolvedValueOnce(6), // pendingCount (NGO)
  }
}));
jest.mock('../../../models/User', () => ({
  __esModule: true,
  default: {
    findById: jest.fn().mockResolvedValue({ _id: 'u1', email: 'a@b.com', username: 'user', role: 'volunteer' }),
    countDocuments: jest.fn().mockResolvedValue(7)
  }
}));

describe('dashboard.controller', () => {
  let req, res;

  beforeEach(() => {
    req = { user: { id: 'u1' }, userId: 'u1' };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  it('should return volunteer dashboard data', async () => {
    await getVolunteerDashboard(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      message: expect.any(String),
      data: expect.objectContaining({
        applications: {
          totalApplied: 3,
          acceptedCount: 1,
          pendingCount: 2
        },
        skillScore: 0,
        user: expect.objectContaining({
          id: 'u1',
          email: 'a@b.com',
          username: 'user',
          role: 'volunteer'
        })
      })
    }));
  });

  it('should return ngo dashboard data', async () => {
    await getNgoDashboard(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      message: expect.any(String),
      data: expect.objectContaining({
        volunteers: 7,
        applications: {
          totalReceived: 10,
          acceptedCount: 4,
          pendingCount: 6
        },
        ngo: expect.objectContaining({
          id: 'u1',
          email: 'a@b.com',
          username: 'user',
          role: 'volunteer'
        })
      })
    }));
  });
});
