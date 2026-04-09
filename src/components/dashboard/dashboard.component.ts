import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.interface';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <!-- Error Notification Banner -->
      <div class="error-banner" *ngIf="errorMessage" role="alert">
        <div class="error-banner-content">
          <span class="error-icon">!</span>
          <span class="error-text">{{ errorMessage }}</span>
          <button class="error-dismiss" (click)="dismissError()" aria-label="Dismiss error">
            &times;
          </button>
        </div>
      </div>

      <header class="dashboard-header">
        <div class="header-content">
          <h1>Welcome to Dashboard</h1>
          <div class="user-actions">
            <div class="user-info" *ngIf="currentUser">
              <span class="user-name">{{ currentUser.firstName }} {{ currentUser.lastName }}</span>
              <span class="user-email">{{ currentUser.email }}</span>
            </div>
            <button class="logout-btn" (click)="logout()" [disabled]="isLoggingOut">
              <span *ngIf="!isLoggingOut">Logout</span>
              <span *ngIf="isLoggingOut">Logging out...</span>
            </button>
          </div>
        </div>
      </header>

      <main class="dashboard-main">
        <!-- User data unavailable warning -->
        <div class="warning-card" *ngIf="!currentUser && !isLoadingUser">
          <div class="warning-icon">!</div>
          <h3>Unable to Load User Data</h3>
          <p>We couldn't retrieve your profile information. Your session may have expired or become invalid.</p>
          <button class="action-btn primary" (click)="retryLoadUser()">
            Retry
          </button>
          <button class="action-btn secondary" (click)="logout()">
            Sign In Again
          </button>
        </div>

        <!-- Loading state -->
        <div class="loading-card" *ngIf="isLoadingUser">
          <div class="spinner"></div>
          <p>Loading your dashboard...</p>
        </div>

        <div class="welcome-card" *ngIf="currentUser">
          <h2>Authentication Successful!</h2>
          <p>You have successfully logged in to the application.</p>
          
          <div class="user-details">
            <h3>User Information:</h3>
            <div class="detail-item">
              <strong>Name:</strong> {{ currentUser.firstName }} {{ currentUser.lastName }}
            </div>
            <div class="detail-item">
              <strong>Email:</strong> {{ currentUser.email }}
            </div>
            <div class="detail-item">
              <strong>User ID:</strong> {{ currentUser.id }}
            </div>
            <div class="detail-item">
              <strong>Member since:</strong> {{ currentUser.createdAt | date:'medium' }}
            </div>
          </div>

          <div class="action-buttons">
            <button class="action-btn primary" (click)="goToProfile()">
              View Profile
            </button>
            <button class="action-btn secondary" (click)="goToSettings()">
              Settings
            </button>
          </div>
        </div>

        <div class="features-grid" *ngIf="currentUser">
          <div class="feature-card">
            <div class="feature-icon">🔐</div>
            <h3>Secure Authentication</h3>
            <p>Your account is protected with industry-standard security measures.</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">📊</div>
            <h3>Dashboard Analytics</h3>
            <p>Track your activity and monitor your account performance.</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">⚙️</div>
            <h3>Account Settings</h3>
            <p>Customize your profile and manage your preferences.</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🚀</div>
            <h3>Get Started</h3>
            <p>Explore all the features available in your dashboard.</p>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    .error-banner {
      background: #fef2f2;
      border-bottom: 2px solid #ef4444;
      padding: 12px 0;
      animation: slideDown 0.3s ease-out;
    }

    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-100%);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .error-banner-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .error-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      background: #ef4444;
      color: white;
      border-radius: 50%;
      font-size: 14px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .error-text {
      flex: 1;
      color: #991b1b;
      font-size: 14px;
      font-weight: 500;
    }

    .error-dismiss {
      background: none;
      border: none;
      color: #991b1b;
      font-size: 20px;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 4px;
      line-height: 1;
      flex-shrink: 0;
    }

    .error-dismiss:hover {
      background: #fee2e2;
    }

    .warning-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      padding: 40px 32px;
      margin-bottom: 32px;
      text-align: center;
      border-top: 4px solid #f59e0b;
    }

    .warning-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      background: #fef3c7;
      color: #d97706;
      border-radius: 50%;
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 16px;
    }

    .warning-card h3 {
      color: #1f2937;
      font-size: 20px;
      font-weight: 700;
      margin: 0 0 12px 0;
    }

    .warning-card p {
      color: #6b7280;
      font-size: 15px;
      margin: 0 0 24px 0;
      line-height: 1.5;
    }

    .warning-card .action-btn {
      margin: 0 8px;
    }

    .loading-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      padding: 48px 32px;
      margin-bottom: 32px;
      text-align: center;
    }

    .loading-card p {
      color: #6b7280;
      font-size: 16px;
      margin: 16px 0 0 0;
    }

    .spinner {
      width: 36px;
      height: 36px;
      border: 3px solid #e5e7eb;
      border-top: 3px solid #3b82f6;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    .dashboard-header {
      background: white;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      padding: 16px 0;
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .dashboard-header h1 {
      color: #1f2937;
      font-size: 24px;
      font-weight: 700;
      margin: 0;
    }

    .user-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .user-name {
      font-weight: 600;
      color: #1f2937;
      font-size: 14px;
    }

    .user-email {
      font-size: 12px;
      color: #6b7280;
    }

    .logout-btn {
      background: #ef4444;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .logout-btn:hover:not(:disabled) {
      background: #dc2626;
      transform: translateY(-1px);
    }

    .logout-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none;
    }

    .dashboard-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 32px 24px;
    }

    .welcome-card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      padding: 32px;
      margin-bottom: 32px;
      text-align: center;
    }

    .welcome-card h2 {
      color: #1f2937;
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 16px 0;
    }

    .welcome-card p {
      color: #6b7280;
      font-size: 16px;
      margin: 0 0 32px 0;
    }

    .user-details {
      background: #f9fafb;
      border-radius: 12px;
      padding: 24px;
      margin: 24px 0;
      text-align: left;
    }

    .user-details h3 {
      color: #1f2937;
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 16px 0;
    }

    .detail-item {
      margin: 8px 0;
      color: #374151;
      font-size: 14px;
    }

    .detail-item strong {
      color: #1f2937;
      margin-right: 8px;
    }

    .action-buttons {
      display: flex;
      gap: 16px;
      justify-content: center;
      margin-top: 32px;
    }

    .action-btn {
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
    }

    .action-btn.primary {
      background: #3b82f6;
      color: white;
    }

    .action-btn.primary:hover {
      background: #2563eb;
      transform: translateY(-1px);
    }

    .action-btn.secondary {
      background: #f3f4f6;
      color: #374151;
      border: 1px solid #d1d5db;
    }

    .action-btn.secondary:hover {
      background: #e5e7eb;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
    }

    .feature-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
      padding: 24px;
      text-align: center;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .feature-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }

    .feature-icon {
      font-size: 32px;
      margin-bottom: 16px;
    }

    .feature-card h3 {
      color: #1f2937;
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 12px 0;
    }

    .feature-card p {
      color: #6b7280;
      font-size: 14px;
      line-height: 1.5;
      margin: 0;
    }

    @media (max-width: 768px) {
      .header-content {
        padding: 0 16px;
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
      }

      .user-actions {
        align-self: stretch;
        justify-content: space-between;
      }

      .dashboard-main {
        padding: 24px 16px;
      }

      .welcome-card {
        padding: 24px;
      }

      .action-buttons {
        flex-direction: column;
        align-items: center;
      }

      .action-btn {
        width: 100%;
        max-width: 200px;
      }

      .features-grid {
        grid-template-columns: 1fr;
      }

      .warning-card .action-btn {
        display: block;
        margin: 8px auto;
      }
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  public authService = inject(AuthService);

  currentUser: User | null = null;
  errorMessage = '';
  isLoggingOut = false;
  isLoadingUser = false;

  private userSubscription: Subscription | null = null;
  private errorDismissTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.loadUser();
  }

  ngOnDestroy(): void {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
    this.clearErrorTimer();
  }

  private loadUser(): void {
    this.isLoadingUser = true;
    this.userSubscription = this.authService.currentUser$.subscribe({
      next: (user) => {
        this.currentUser = user;
        this.isLoadingUser = false;

        if (!user) {
          this.showError('Your session data could not be loaded. Please try signing in again.');
        }
      },
      error: (err) => {
        this.isLoadingUser = false;
        this.showError('An unexpected error occurred while loading your profile. Please try again.');
        console.error('Failed to load user data:', err);
      }
    });
  }

  retryLoadUser(): void {
    this.dismissError();
    this.loadUser();
  }

  logout(): void {
    this.isLoggingOut = true;
    try {
      this.authService.logout();
      this.router.navigate(['/login']).catch(() => {
        this.isLoggingOut = false;
        this.showError('Unable to redirect to the login page. Please try refreshing the browser.');
      });
    } catch (err) {
      this.isLoggingOut = false;
      this.showError('Something went wrong while logging out. Please try again.');
      console.error('Logout failed:', err);
    }
  }

  goToProfile(): void {
    this.showError('The Profile page is not available yet. This feature is coming soon!');
  }

  goToSettings(): void {
    this.showError('The Settings page is not available yet. This feature is coming soon!');
  }

  showError(message: string): void {
    this.errorMessage = message;
    this.clearErrorTimer();
    this.errorDismissTimer = setTimeout(() => {
      this.errorMessage = '';
    }, 8000);
  }

  dismissError(): void {
    this.errorMessage = '';
    this.clearErrorTimer();
  }

  private clearErrorTimer(): void {
    if (this.errorDismissTimer) {
      clearTimeout(this.errorDismissTimer);
      this.errorDismissTimer = null;
    }
  }
}
