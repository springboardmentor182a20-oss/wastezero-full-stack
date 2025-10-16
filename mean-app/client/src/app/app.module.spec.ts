import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';

describe('AppModule', () => {
  it('should create the AppModule', () => {
    const module = TestBed.configureTestingModule({ imports: [AppModule] });
    expect(module).toBeTruthy();
  });
});
