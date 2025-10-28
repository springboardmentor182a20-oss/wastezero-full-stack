import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgoMessagesComponent } from './messages';

describe('NgoMessagesComponent', () => {
  let component: NgoMessagesComponent;
  let fixture: ComponentFixture<NgoMessagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgoMessagesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NgoMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
