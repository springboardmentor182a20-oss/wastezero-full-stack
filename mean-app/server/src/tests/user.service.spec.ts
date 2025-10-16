import * as userService from '../../api/modules/user/user.service';
import User from '../../api/modules/user/user.model';
import PendingVerification from '../../api/modules/user/pending-verification.model';

jest.mock('../../api/modules/user/user.model');
jest.mock('../../api/modules/user/pending-verification.model');
jest.mock('../../../server/src/utils/mailer', () => ({ sendVerificationEmail: jest.fn() }));

import bcrypt from 'bcryptjs';
import { sendVerificationEmail } from '../../utils/mailer';
import { generateVerificationToken } from '../../utils/token';

jest.mock('bcryptjs');
jest.mock('../../utils/token');

describe('registerUserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should throw on missing required fields', async () => {
    await expect(userService.registerUserService({ name: '', email: '', password: '', role: '' } as any)).rejects.toMatchObject({ status: 400 });
  });

  it('should throw when email already exists', async () => {
    // @ts-ignore
    User.findOne = jest.fn().mockResolvedValue({ _id: '123' });
    await expect(userService.registerUserService({ name: 'A', email: 'a@b.com', password: 'Pass1234', role: 'volunteer' } as any)).rejects.toMatchObject({ status: 409 });
  });

  it('should create pending verification and call sendVerificationEmail on success', async () => {
    // no existing user
    // @ts-ignore
    User.findOne = jest.fn().mockResolvedValue(null);
    // @ts-ignore
    PendingVerification.findOne = jest.fn().mockResolvedValue(null);
    // mock deleteOne
    // @ts-ignore
    PendingVerification.deleteOne = jest.fn().mockResolvedValue({});
    // mock save on instance
    // @ts-ignore
    PendingVerification.prototype.save = jest.fn().mockResolvedValue({});

    // mock bcrypt hashing
    // @ts-ignore
    bcrypt.hash = jest.fn().mockResolvedValue('hashed');
    // mock token generator
    // @ts-ignore
    (generateVerificationToken as jest.Mock).mockReturnValue('tok123');

    const res = await userService.registerUserService({ name: 'A', email: 'a@b.com', password: 'Pass1234', role: 'volunteer' } as any);
    expect(res).toHaveProperty('message');
    expect(PendingVerification.prototype.save).toHaveBeenCalled();
    expect((sendVerificationEmail as jest.Mock)).toHaveBeenCalledWith('a@b.com', 'A', 'tok123');
  });
});
