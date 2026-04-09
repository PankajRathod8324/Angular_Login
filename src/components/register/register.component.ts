import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CustomValidators } from '../../validators/custom.validators';
import { RegisterData } from '../../models/user.interface';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1>Create Account</h1>
          <p>Join us today and get started</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-row">
            <div class="form-group">
              <label for="firstName">First Name</label>
              <input
                type="text"
                id="firstName"
                formControlName="firstName"
                class="form-input"
                [class.error]="isFieldInvalid('firstName')"
                placeholder="Enter first name"
              />
              <div class="error-message" *ngIf="isFieldInvalid('firstName')">
                <span *ngIf="registerForm.get('firstName')?.errors?.['required']">First name is required</span>
                <span *ngIf="registerForm.get('firstName')?.errors?.['minlength']">Must be at least 2 characters</span>
                <span *ngIf="registerForm.get('firstName')?.errors?.['safeName']">Only letters, spaces, hyphens, and apostrophes allowed</span>
              </div>
            </div>

            <div class="form-group">
              <label for="lastName">Last Name</label>
              <input
                type="text"
                id="lastName"
                formControlName="lastName"
                class="form-input"
                [class.error]="isFieldInvalid('lastName')"
                placeholder="Enter last name"
              />
              <div class="error-message" *ngIf="isFieldInvalid('lastName')">
                <span *ngIf="registerForm.get('lastName')?.errors?.['required']">Last name is required</span>
                <span *ngIf="registerForm.get('lastName')?.errors?.['minlength']">Must be at least 2 characters</span>
                <span *ngIf="registerForm.get('lastName')?.errors?.['safeName']">Only letters, spaces, hyphens, and apostrophes allowed</span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email Address</label>
            <input
              type="email"
              id="email"
              formControlName="email"
              class="form-input"
              [class.error]="isFieldInvalid('email')"
              placeholder="Enter your email"
            />
            <div class="error-message" *ngIf="isFieldInvalid('email')">
              <span *ngIf="registerForm.get('email')?.errors?.['required']">Email is required</span>
              <span *ngIf="registerForm.get('email')?.errors?.['email']">Please enter a valid email</span>
            </div>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <div class="password-input-container">
              <input
                [type]="showPassword ? 'text' : 'password'"
                id="password"
                formControlName="password"
                class="form-input"
                [class.error]="isFieldInvalid('password')"
                placeholder="Create a strong password"
              />
              <button
                type="button"
                class="password-toggle"
                (click)="togglePasswordVisibility()"
              >
                {{ showPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
            
            <div class="password-strength" *ngIf="registerForm.get('password')?.value">
              <div class="strength-indicator">
                <div class="strength-bar" [class.weak]="passwordStrength === 'weak'" 
                     [class.medium]="passwordStrength === 'medium'" 
                     [class.strong]="passwordStrength === 'strong'"></div>
              </div>
              <span class="strength-text">{{ passwordStrength | titlecase }} password</span>
            </div>

            <div class="error-message" *ngIf="isFieldInvalid('password')">
              <span *ngIf="registerForm.get('password')?.errors?.['required']">Password is required</span>
              <div *ngIf="registerForm.get('password')?.errors?.['passwordStrength']" class="password-requirements">
                <p>Password must contain:</p>
                <ul>
                  <li [class.valid]="registerForm.get('password')?.errors?.['passwordStrength']?.isValidLength">
                    At least 8 characters
                  </li>
                  <li [class.valid]="registerForm.get('password')?.errors?.['passwordStrength']?.hasUpper">
                    One uppercase letter
                  </li>
                  <li [class.valid]="registerForm.get('password')?.errors?.['passwordStrength']?.hasLower">
                    One lowercase letter
                  </li>
                  <li [class.valid]="registerForm.get('password')?.errors?.['passwordStrength']?.hasNumber">
                    One number
                  </li>
                  <li [class.valid]="registerForm.get('password')?.errors?.['passwordStrength']?.hasSpecial">
                    One special character
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <input
              [type]="showConfirmPassword ? 'text' : 'password'"
              id="confirmPassword"
              formControlName="confirmPassword"
              class="form-input"
              [class.error]="isFieldInvalid('confirmPassword')"
              placeholder="Confirm your password"
            />
            <div class="error-message" *ngIf="isFieldInvalid('confirmPassword')">
              <span *ngIf="registerForm.get('confirmPassword')?.errors?.['required']">Please confirm your password</span>
              <span *ngIf="registerForm.get('confirmPassword')?.errors?.['passwordMismatch']">Passwords do not match</span>
            </div>
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="acceptTerms">
              <span class="checkmark"></span>
              I agree to the <a href="#" class="terms-link">Terms of Service</a> and <a href="#" class="terms-link">Privacy Policy</a>
            </label>
            <div class="error-message" *ngIf="isFieldInvalid('acceptTerms')">
              You must accept the terms and conditions
            </div>
          </div>

          <div class="error-message" *ngIf="errorMessage">
            {{ errorMessage }}
          </div>

          <button
            type="submit"
            class="submit-btn"
            [disabled]="registerForm.invalid || authService.isLoading()"
          >
            <span *ngIf="!authService.isLoading()">Create Account</span>
            <span *ngIf="authService.isLoading()" class="loading-spinner">
              <div class="spinner"></div>
              Creating account...
            </span>
          </button>
        </form>

        <div class="auth-footer">
          <p>Already have an account? 
            <button type="button" class="link-btn" (click)="navigateToLogin()">
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .auth-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
      padding: 40px;
      width: 100%;
      max-width: 500px;
      animation: slideIn 0.5s ease-out;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .auth-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .auth-header h1 {
      font-size: 28px;
      font-weight: 700;
      color: #1f2937;
      margin: 0 0 8px 0;
    }

    .auth-header p {
      color: #6b7280;
      font-size: 16px;
      margin: 0;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    label {
      font-weight: 600;
      color: #374151;
      font-size: 14px;
    }

    .form-input {
      padding: 12px 16px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      font-size: 16px;
      transition: all 0.2s ease;
      background: #f9fafb;
    }

    .form-input:focus {
      outline: none;
      border-color: #3b82f6;
      background: white;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .form-input.error {
      border-color: #ef4444;
      background: #fef2f2;
    }

    .password-input-container {
      position: relative;
    }

    .password-toggle {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      cursor: pointer;
      font-size: 18px;
      padding: 4px;
      border-radius: 4px;
      transition: background-color 0.2s ease;
    }

    .password-toggle:hover {
      background-color: #f3f4f6;
    }

    .password-strength {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 8px;
    }

    .strength-indicator {
      flex: 1;
      height: 4px;
      background: #e5e7eb;
      border-radius: 2px;
      overflow: hidden;
    }

    .strength-bar {
      height: 100%;
      border-radius: 2px;
      transition: all 0.3s ease;
      width: 0%;
    }

    .strength-bar.weak {
      width: 33%;
      background: #ef4444;
    }

    .strength-bar.medium {
      width: 66%;
      background: #f59e0b;
    }

    .strength-bar.strong {
      width: 100%;
      background: #10b981;
    }

    .strength-text {
      font-size: 12px;
      font-weight: 500;
      color: #6b7280;
    }

    .password-requirements {
      margin-top: 8px;
    }

    .password-requirements p {
      margin: 0 0 8px 0;
      font-size: 14px;
      color: #6b7280;
    }

    .password-requirements ul {
      margin: 0;
      padding-left: 20px;
      list-style: none;
    }

    .password-requirements li {
      font-size: 13px;
      color: #ef4444;
      margin: 4px 0;
      position: relative;
    }

    .password-requirements li:before {
      content: "✗";
      position: absolute;
      left: -16px;
      color: #ef4444;
    }

    .password-requirements li.valid {
      color: #10b981;
    }

    .password-requirements li.valid:before {
      content: "✓";
      color: #10b981;
    }

    .checkbox-label {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 14px;
      color: #6b7280;
      cursor: pointer;
      line-height: 1.5;
    }

    .checkbox-label input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: #3b82f6;
      margin-top: 2px;
      flex-shrink: 0;
    }

    .terms-link {
      color: #3b82f6;
      text-decoration: none;
      font-weight: 500;
    }

    .terms-link:hover {
      text-decoration: underline;
    }

    .error-message {
      color: #ef4444;
      font-size: 14px;
      margin-top: 4px;
    }

    .submit-btn {
      background: #3b82f6;
      color: white;
      border: none;
      padding: 14px 24px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .submit-btn:hover:not(:disabled) {
      background: #2563eb;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
    }

    .submit-btn:disabled {
      background: #9ca3af;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .loading-spinner {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid transparent;
      border-top: 2px solid currentColor;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    .auth-footer {
      text-align: center;
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e5e7eb;
    }

    .auth-footer p {
      color: #6b7280;
      font-size: 14px;
      margin: 0;
    }

    .link-btn {
      background: none;
      border: none;
      color: #3b82f6;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      transition: color 0.2s ease;
    }

    .link-btn:hover {
      color: #2563eb;
      text-decoration: underline;
    }

    @media (max-width: 640px) {
      .auth-container {
        padding: 16px;
      }
      
      .auth-card {
        padding: 24px;
      }

      .form-row {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .checkbox-label {
        align-items: flex-start;
      }
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  public authService = inject(AuthService);

  registerForm: FormGroup;
  showPassword = false;
  showConfirmPassword = false;
  errorMessage = '';
  passwordStrength = 'weak';

  constructor() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), CustomValidators.safeName()]],
      lastName: ['', [Validators.required, Validators.minLength(2), CustomValidators.safeName()]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, CustomValidators.passwordStrength()]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]]
    }, {
      validators: [CustomValidators.matchPasswords('password', 'confirmPassword')]
    });

    // Watch password changes for strength indicator
    this.registerForm.get('password')?.valueChanges.subscribe(password => {
      this.updatePasswordStrength(password);
    });
  }

  updatePasswordStrength(password: string): void {
    if (!password) {
      this.passwordStrength = 'weak';
      return;
    }

    const hasNumber = /[0-9]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isValidLength = password.length >= 8;

    const criteriaCount = [hasNumber, hasUpper, hasLower, hasSpecial, isValidLength]
      .filter(Boolean).length;

    if (criteriaCount <= 2) {
      this.passwordStrength = 'weak';
    } else if (criteriaCount <= 4) {
      this.passwordStrength = 'medium';
    } else {
      this.passwordStrength = 'strong';
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    const registerData: RegisterData = {
      firstName: this.registerForm.value.firstName,
      lastName: this.registerForm.value.lastName,
      email: this.registerForm.value.email,
      password: this.registerForm.value.password,
      confirmPassword: this.registerForm.value.confirmPassword
    };

    this.errorMessage = '';
    
    this.authService.register(registerData).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.errorMessage = error.message || 'Registration failed. Please try again.';
      }
    });
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
  }
}
