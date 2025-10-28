import {
  Component,
  ViewChild,
  ElementRef,
  AfterViewInit,
  ChangeDetectionStrategy,
  signal, // Import signal
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-signup-volunteer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signup-volunteer.component.html',
  styleUrls: ['./signup-volunteer.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush, // Use OnPush for better performance
})
export class SignupVolunteerComponent implements AfterViewInit {
  /** Role state managed by a signal */
  role = signal<'volunteer' | 'ngo'>('volunteer');

  /** Reactive form instance */
  signupForm: FormGroup;

  /** API error message state */
  errorMessage = signal<string | null>(null);

  /** Form submission state */
  submitted = signal(false);

  /** Canvas element for captcha */
  @ViewChild('captchaCanvas', { static: false })
  captchaCanvas!: ElementRef<HTMLCanvasElement>;

  /** Stores the generated captcha code */
  private captchaCode = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService
  ) {
    // Form controls with professional regex validations
    this.signupForm = this.fb.group({
      firstName: [
        '',
        [
          Validators.required,
          // Must contain at least one lowercase and one uppercase letter
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])[a-zA-Z]+$/),
        ],
      ],
      lastName: [
        '',
        [
          Validators.required,
          // Must contain at least one lowercase and one uppercase letter
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])[a-zA-Z]+$/),
        ],
      ],
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(4),
          // Must contain lowercase, uppercase, a number, and can include underscores
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z0-9_]+$/),
        ],
      ],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          // Must contain lowercase, uppercase, number, and a special character
          Validators.pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[_.!@#$%^&*])[A-Za-z\d_.!@#$%^&*]+$/
          ),
        ],
      ],
      confirmPassword: ['', Validators.required],
      captcha: ['', Validators.required],
      agree: [false, Validators.requiredTrue],
    });
  }

  /** Generate captcha once the view is ready */
  ngAfterViewInit(): void {
    this.generateCaptcha();
  }

  /** Toggle between volunteer and NGO signup */
  toggleRole(role: 'volunteer' | 'ngo'): void {
    this.role.set(role); // Set signal value
    if (role === 'ngo') {
      this.router.navigate(['/signup-ngo']);
    } else {
      this.router.navigate(['/signup-volunteer']);
    }
  }

  /** Generate captcha code and draw on canvas */
  generateCaptcha(): void {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    this.captchaCode = Array.from({ length: 5 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('');

    const canvas = this.captchaCanvas.nativeElement;
    const ctx = canvas.getContext('2d')!;

    // Clear previous captcha
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Text styling and distortion
    ctx.font = '26px Verdana';
    ctx.fillStyle = '#333';
    ctx.setTransform(
      1,
      0.1 * (Math.random() - 0.5), // Shear Y
      0.1 * (Math.random() - 0.5), // Shear X
      1,
      0,
      0
    );
    ctx.fillText(this.captchaCode, 10, 30);

    // Add noise lines
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.5})`; // Lighter noise
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }
    
    // Reset transform for any future drawing (good practice)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /** Submit signup form */
  submit(): void {
    this.submitted.set(true);
    this.errorMessage.set(null); // Clear previous errors

    // Mark all fields as touched to trigger validation messages
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.submitted.set(false);
      return;
    }

    const {
      password,
      confirmPassword,
      captcha,
      email,
      username,
      firstName,
      lastName,
      agree,
    } = this.signupForm.value;

    // Check password match
    if (password !== confirmPassword) {
      this.errorMessage.set('Passwords do not match!');
      this.submitted.set(false);
      return;
    }

    // Check captcha
    if (captcha.trim().toUpperCase() !== this.captchaCode.toUpperCase()) {
      this.errorMessage.set('Captcha incorrect! Please try again.');
      this.generateCaptcha(); // Refresh captcha
      this.submitted.set(false);
      return;
    }

    // Call authentication service
    this.auth
      .signupVolunteer({
        firstName,
        lastName,
        username,
        email,
        password,
        role: 'volunteer',
        agree,
      })
      .subscribe({
        next: () => {
          // Navigate to verification page on success
          this.router.navigate(['/verify-email'], {
            state: { email, accountType: 'volunteer' },
          });
          // No need to set submitted(false) on successful navigation
        },
        error: (err) => {
          // Display API errors
          this.errorMessage.set(err.error?.message || 'Signup failed. Please try again.');
          this.submitted.set(false); // Allow user to try again
          this.generateCaptcha(); // Refresh captcha on error
        },
      });
  }

  /** Utility getter for easy template access */
  get f() {
    return this.signupForm.controls;
  }
}
