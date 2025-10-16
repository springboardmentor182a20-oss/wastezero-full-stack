import { TestBed } from '@angular/core/testing';
import { MailVerificationModule } from './mail-verification.module';

describe('MailVerificationModule', () => {
  it('should be created', () => {
    const module = TestBed.configureTestingModule({ imports: [MailVerificationModule] });
    expect(module).toBeTruthy();
  });
});
