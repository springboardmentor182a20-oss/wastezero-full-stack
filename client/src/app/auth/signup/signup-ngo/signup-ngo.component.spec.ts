import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignupNgoComponent } from './signup-ngo.component';

describe('SignupNgoComponent', () => {
  let component: SignupNgoComponent;
  let fixture: ComponentFixture<SignupNgoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignupNgoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignupNgoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
