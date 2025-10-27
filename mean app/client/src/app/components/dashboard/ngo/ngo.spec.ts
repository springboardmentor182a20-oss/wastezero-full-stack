import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Ngo } from './ngo';

describe('Ngo', () => {
  let component: Ngo;
  let fixture: ComponentFixture<Ngo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ngo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Ngo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
