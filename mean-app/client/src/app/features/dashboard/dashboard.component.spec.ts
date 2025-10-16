import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { By } from '@angular/platform-browser';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [DashboardComponent],
      providers: [{ provide: Router, useValue: routerSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should redirect to login if no user in localStorage', () => {
    localStorage.removeItem('currentUser');
    component.ngOnInit();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
    expect(component.currentUser).toBeNull();
  });

  it('should set currentUser when localStorage has data and render greeting and logout', () => {
    const user = { id: '1', name: 'Test User', email: 'a@b.com', role: 'volunteer', is_verified: true };
    localStorage.setItem('currentUser', JSON.stringify(user));
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.currentUser).toEqual(user);

    const greetingEl = fixture.debugElement.query(By.css('.user-greeting'));
    expect(greetingEl).toBeTruthy();
    expect(greetingEl.nativeElement.textContent).toContain('Test User');

    const logoutBtn = fixture.debugElement.query(By.css('.logout-btn'));
    expect(logoutBtn).toBeTruthy();
  });

  it('should show volunteer action card for volunteer role and ngo card for ngo role', () => {
    const volunteer = { id: '1', name: 'Vol', email: 'v@b.com', role: 'volunteer', is_verified: true };
    localStorage.setItem('currentUser', JSON.stringify(volunteer));
    component.ngOnInit();
    fixture.detectChanges();

    let volunteerCard = fixture.debugElement.query(By.css('.action-card h4'));
    expect(volunteerCard.nativeElement.textContent).toContain('🎯 Find Opportunities');

    // Switch to NGO
    const ngo = { id: '2', name: 'NGO', email: 'n@b.com', role: 'ngo', is_verified: true };
    localStorage.setItem('currentUser', JSON.stringify(ngo));
    component.ngOnInit();
    fixture.detectChanges();

    const allCards = fixture.debugElement.queryAll(By.css('.action-card'));
    // There should be at least one card with 'Post Opportunity' when role is ngo
    const ngoCard = allCards.find(c => c.nativeElement.textContent.includes('Post Opportunity'));
    expect(ngoCard).toBeTruthy();
  });

  it('logout should clear localStorage and navigate to login when button clicked', () => {
    const user = { id: '1', name: 'Test', email: 'a@b.com', role: 'user', is_verified: true };
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('isLoggedIn', 'true');
    component.ngOnInit();
    fixture.detectChanges();

    const logoutBtn = fixture.debugElement.query(By.css('.logout-btn'));
    expect(logoutBtn).toBeTruthy();

    logoutBtn.triggerEventHandler('click', null);

    expect(localStorage.getItem('currentUser')).toBeNull();
    expect(localStorage.getItem('isLoggedIn')).toBeNull();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});
