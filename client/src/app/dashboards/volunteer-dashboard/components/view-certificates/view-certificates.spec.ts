import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewCertificates } from './view-certificates';

describe('ViewCertificates', () => {
  let component: ViewCertificates;
  let fixture: ComponentFixture<ViewCertificates>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewCertificates]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewCertificates);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
