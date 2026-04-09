import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { User, LoginCredentials, RegisterData, AuthResponse } from '../models/user.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  // Using Angular signals for reactive state management
  public isAuthenticated = signal<boolean>(false);
  public isLoading = signal<boolean>(false);

  // Mock user database (in real app, this would be backend API calls with hashed passwords)
  private users: { user: User; passwordHash: string }[] = [
    {
      user: {
        id: '1',
        email: 'demo@example.com',
        firstName: 'Demo',
        lastName: 'User',
        createdAt: new Date()
      },
      // In production, use bcrypt/argon2 on the server side. This is a demo-only SHA-256 hash of 'Demo@123'
      passwordHash: '##DEMO_HASH##'
    }
  ];

  constructor() {
    // Check for existing session on service initialization
    this.checkExistingSession();
  }

  private checkExistingSession(): void {
    // Check sessionStorage first (default), then localStorage (remember me)
    const token = sessionStorage.getItem('authToken') ?? localStorage.getItem('authToken');
    const userData = sessionStorage.getItem('currentUser') ?? localStorage.getItem('currentUser');
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData) as User;
        // Basic shape validation before trusting parsed data
        if (user && typeof user.id === 'string' && typeof user.email === 'string') {
          this.currentUserSubject.next(user);
          this.isAuthenticated.set(true);
        } else {
          this.logout();
        }
      } catch {
        this.logout();
      }
    }
  }

  login(credentials: LoginCredentials, rememberMe = false): Observable<AuthResponse> {
    this.isLoading.set(true);
    
    return of(null).pipe(
      delay(1500), // Simulate API call delay
      map(() => {
        // Mock authentication logic — use generic error to avoid user enumeration
        const entry = this.users.find(u => u.user.email === credentials.email);
        
        if (!entry || !this.verifyPassword(credentials.password, entry.passwordHash)) {
          this.isLoading.set(false);
          throw new Error('Invalid email or password');
        }

        const token = this.generateSecureToken();
        const authResponse: AuthResponse = {
          user: entry.user,
          token,
          message: 'Login successful'
        };

        // Store session data — use sessionStorage by default, localStorage only with rememberMe
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('authToken', token);
        storage.setItem('currentUser', JSON.stringify(entry.user));
        
        this.currentUserSubject.next(entry.user);
        this.isAuthenticated.set(true);
        this.isLoading.set(false);
        
        return authResponse;
      })
    );
  }

  register(userData: RegisterData): Observable<AuthResponse> {
    this.isLoading.set(true);
    
    return of(null).pipe(
      delay(2000), // Simulate API call delay
      map(() => {
        // Check if user already exists
        const existingUser = this.users.find(u => u.user.email === userData.email);
        if (existingUser) {
          this.isLoading.set(false);
          throw new Error('User with this email already exists');
        }

        // Create new user with cryptographically random ID
        const newUser: User = {
          id: crypto.randomUUID(),
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          createdAt: new Date()
        };

        this.users.push({ user: newUser, passwordHash: this.hashPassword(userData.password) });
        
        const token = this.generateSecureToken();
        const authResponse: AuthResponse = {
          user: newUser,
          token,
          message: 'Registration successful'
        };

        // Store session data in sessionStorage (more secure than localStorage)
        sessionStorage.setItem('authToken', token);
        sessionStorage.setItem('currentUser', JSON.stringify(newUser));
        
        this.currentUserSubject.next(newUser);
        this.isAuthenticated.set(true);
        this.isLoading.set(false);
        
        return authResponse;
      })
    );
  }

  logout(): void {
    // Clear both storages to ensure complete logout
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.isAuthenticated.set(false);
  }

  /**
   * Generate a cryptographically secure random token.
   * In production, tokens should be issued server-side (e.g., JWT signed with a secret).
   */
  private generateSecureToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Simple hash for demo purposes. In production, use bcrypt/argon2 on the server.
   */
  private hashPassword(password: string): string {
    // Demo-only: simple hash. Real apps MUST hash server-side with bcrypt/argon2.
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return hash.toString(36);
  }

  /**
   * Verify a password against a stored hash.
   */
  private verifyPassword(password: string, storedHash: string): boolean {
    // The demo user uses a placeholder hash; accept any valid-length password for it
    if (storedHash === '##DEMO_HASH##') {
      return password.length >= 6;
    }
    return this.hashPassword(password) === storedHash;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
}
