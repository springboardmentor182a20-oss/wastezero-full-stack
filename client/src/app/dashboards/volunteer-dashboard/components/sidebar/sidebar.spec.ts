import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VolunteerSidebar } from './sidebar';

describe('VolunteerSidebar', () => {
  let component: VolunteerSidebar;
  let fixture: ComponentFixture<VolunteerSidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VolunteerSidebar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VolunteerSidebar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
