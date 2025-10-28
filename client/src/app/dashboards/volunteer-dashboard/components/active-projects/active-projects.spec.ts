import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveProjects } from './active-projects';

describe('ActiveProjects', () => {
  let component: ActiveProjects;
  let fixture: ComponentFixture<ActiveProjects>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActiveProjects]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiveProjects);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
