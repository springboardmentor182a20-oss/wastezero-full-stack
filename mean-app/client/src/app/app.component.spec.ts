import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { RouterOutlet } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent, BrowserAnimationsModule, RouterTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should have title "mean-app"', () => {
    expect(component.title).toBe('mean-app');
  });

  it('should render main and router-outlet', () => {
    const el: HTMLElement = fixture.nativeElement;
    const main = el.querySelector('main');
    expect(main).toBeTruthy();
    // router-outlet is an element in the template
    expect(main?.querySelector('router-outlet')).toBeTruthy();
  });

  describe('prepareRoute', () => {
    it('should return the animation string from outlet', () => {
      const mockOutlet = { activatedRouteData: { animation: 'LoginPage' } } as unknown as RouterOutlet;
      const result = component.prepareRoute(mockOutlet);
      expect(result).toBe('LoginPage');
    });

    it('should return undefined when outlet has no animation', () => {
      const mockOutlet = { activatedRouteData: {} } as unknown as RouterOutlet;
      const result = component.prepareRoute(mockOutlet);
      expect(result).toBeUndefined();
    });

    it('should handle null or undefined outlet gracefully', () => {
      // @ts-ignore - intentionally passing invalid values to exercise edge cases
      expect(component.prepareRoute(null)).toBeUndefined();
      // @ts-ignore
      expect(component.prepareRoute(undefined)).toBeUndefined();
    });
  });
});
