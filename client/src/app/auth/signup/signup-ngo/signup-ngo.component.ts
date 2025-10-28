import {
  Component,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnInit, // Added OnInit
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl, // Import AbstractControl for custom validator
  ValidationErrors,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LocationService } from '../../../services/location.service';
import { AuthService } from '../../../services/auth.service';

/**
 * Custom validator to check if password and confirmPassword match
 */
export function passwordMatchValidator(
  control: AbstractControl
): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-signup-ngo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signup-ngo.component.html',
  styleUrls: ['./signup-ngo.component.css'],
})
export class SignupNgoComponent implements OnInit, AfterViewInit {
  /** Role toggle (volunteer/ngo) */
  role: 'ngo' | 'volunteer' = 'ngo';

  /** Reactive form instance */
  signupForm: FormGroup;

  /** Dropdown lists */
  states: string[] = [];
  districts: string[] = [];

  /** General form error message */
  formError: string | null = null;

  /** Captcha */
  @ViewChild('captchaCanvas', { static: false })
  captchaCanvas!: ElementRef<HTMLCanvasElement>;
  private captchaCode = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private locationService: LocationService,
    private auth: AuthService
  ) {
    this.signupForm = this.fb.group(
      {
        ngoName: [
          '',
          [
            Validators.required,
            // Requires at least one lowercase and one uppercase letter, allows spaces
            Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])[A-Za-z\s]+$/),
          ],
        ],
        email: ['', [Validators.required, Validators.email]],
        darpanId: [
          '',
          [
            Validators.required,
            // UPDATED: Validates exactly 9 numerical digits
            Validators.pattern(/^[0-9]{9}$/),
          ],
        ],
        state: ['', Validators.required],
        district: ['', Validators.required],
        ngoType: ['', Validators.required],
        sector: ['', Validators.required],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(8),
            // Requires upper, lower, digit, and special char/underscore
            Validators.pattern(
              /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[_\W])[A-Za-z\d_\W]+$/
            ),
          ],
        ],
        confirmPassword: ['', Validators.required],
        captcha: ['', Validators.required],
        agree: [false, Validators.requiredTrue],
      },
      {
        // ADDED: Custom validator for the whole form
        validators: passwordMatchValidator,
      }
    );
  }

  /** Load states and districts data on init */
  ngOnInit(): void {
    this.locationService.getStatesAndDistricts().subscribe((data) => {
      this.states = Object.keys(data);

      // Setup listener for state changes to update districts
      this.signupForm.get('state')?.valueChanges.subscribe((state) => {
        this.districts = data[state] || [];
        this.signupForm.get('district')?.reset('');
      });
    });
  }

  /** Generate captcha after view is ready */
  ngAfterViewInit(): void {
    // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      this.generateCaptcha();
    }, 0);
  }

  /** Toggle between volunteer and NGO signup */
  toggleRole(role: 'volunteer' | 'ngo'): void {
    this.role = role;
    if (role === 'volunteer') {
      this.router.navigate(['/signup-volunteer']);
    } else {
      // Already on signup-ngo, no navigation needed
      // this.router.navigate(['/signup-ngo']);
    }
  }

  /** Generate captcha code and draw on canvas */
  generateCaptcha(): void {
    if (!this.captchaCanvas) {
      return; // Guard clause if canvas is not ready
    }

    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    this.captchaCode = Array.from({ length: 5 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('');

    const canvas = this.captchaCanvas.nativeElement;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return; // Guard clause if context is not available
    }

    // Clear and fill background
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Reset transform before drawing text
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Set text properties
    ctx.font = '26px Verdana';
    ctx.fillStyle = '#333';

    // Apply a slight random transformation for distortion
    ctx.setTransform(
      1,
      0.1 * (Math.random() - 0.5), // y-skew
      0.1 * (Math.random() - 0.5), // x-skew
      1,
      0,
      0
    );
    // Draw text
    ctx.fillText(this.captchaCode, 10, 30);

    // Reset transform for drawing noise lines
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Draw noise lines
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.5 + 0.2})`; // Fainter lines
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }
  }

  /** Handle form submission */
  submit(): void {
    // Clear any previous form errors
    this.formError = null;

    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.formError = 'Please correct the errors in the form.';
      return;
    }

    const {
      ngoName,
      email,
      darpanId,
      state,
      district,
      ngoType,
      sector,
      password,
      captcha,
      agree, // 'agree' is already included
    } = this.signupForm.value;

    // UPDATED: Replaced alert with formError
    if (captcha.trim().toUpperCase() !== this.captchaCode.toUpperCase()) {
      this.formError = 'The entered captcha is incorrect.';
      this.generateCaptcha(); // Refresh captcha
      return;
    }

    // UPDATED: Password match check is now handled by the custom validator
    // No need for the manual 'if (password !== confirmPassword)' check here

    // Proceed with signup
    this.auth
      .signupNgo({
        ngoName,
        email,
        darpanId,
        state,
        district,
        ngoType,
        sector,
        password,
        role: 'ngo',
        agree: agree,
      })
      .subscribe({
        next: () =>
          // On success, navigate to email verification
          this.router.navigate(['/verify-email'], {
            state: { email, accountType: 'ngo' },
          }),
        error: (err) => {
          // UPDATED: Replaced alert with formError
          this.formError = err.error?.message || 'Signup failed. Please try again.';
          this.generateCaptcha(); // Refresh captcha on failed signup
        },
      });
  }

  /** Redirect user to sign-in page */
  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  /** Utility getter for easy template access */
  get f() {
    return this.signupForm.controls;
  }
}
