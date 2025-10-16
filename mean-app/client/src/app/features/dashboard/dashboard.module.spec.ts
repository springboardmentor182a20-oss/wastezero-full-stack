import { TestBed } from '@angular/core/testing';
import { DashboardModule } from './dashboard.module';

describe('DashboardModule', () => {
  it('should be created', () => {
    const module = TestBed.configureTestingModule({ imports: [DashboardModule] });
    expect(module).toBeTruthy();
  });
});
