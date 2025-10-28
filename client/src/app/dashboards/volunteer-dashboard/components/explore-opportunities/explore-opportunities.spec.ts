import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExploreOpportunities } from './explore-opportunities';

describe('ExploreOpportunities', () => {
  let component: ExploreOpportunities;
  let fixture: ComponentFixture<ExploreOpportunities>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExploreOpportunities]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExploreOpportunities);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
