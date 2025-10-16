import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { MailVerificationComponent } from './mail-verification.component';

describe('MailVerificationComponent', () => {
  let component: MailVerificationComponent;
  let fixture: ComponentFixture<MailVerificationComponent>;

  function setupWithQueryParams(params: any) {
    const activatedRouteStub = { queryParams: of(params) } as unknown as ActivatedRoute;
    TestBed.configureTestingModule({
      declarations: [MailVerificationComponent],
      providers: [{ provide: ActivatedRoute, useValue: activatedRouteStub }]
    }).compileComponents();

    fixture = TestBed.createComponent(MailVerificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should set verificationStatus and message when query params provided', () => {
    setupWithQueryParams({ status: 'success', message: 'Verified' });
    expect(component.verificationStatus).toBe('success');
    expect(component.message).toBe('Verified');
  });

  it('should set error state when query params missing', () => {
    setupWithQueryParams({});
    expect(component.verificationStatus).toBe('error');
    expect(component.message).toContain('No verification data found');
  });
});
