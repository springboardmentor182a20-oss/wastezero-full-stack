import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { DashboardRoutingModule } from './dashboard-routing.module';

describe('DashboardRoutingModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([]), DashboardRoutingModule]
    });
  });

  it('should be created', () => {
    const mod = TestBed.inject(DashboardRoutingModule as any);
    expect(mod).toBeTruthy();
  });
});
