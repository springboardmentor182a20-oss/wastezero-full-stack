import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OpportunitiesComponent } from './opportunities.component';
import { HttpClientTestingModule } from '@angular/common/http/testing'; // ✅ provides HttpClient
import { OpportunityService } from '../../services/opportunity.service';

describe('OpportunitiesComponent', () => {
  let component: OpportunitiesComponent;
  let fixture: ComponentFixture<OpportunitiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        OpportunitiesComponent,
        HttpClientTestingModule // ✅ must import this to provide HttpClient for OpportunityService
      ],
      providers: [
        OpportunityService // Optional: if not provided in component's `providedIn: 'root'`
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OpportunitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

