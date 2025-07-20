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

  // Mock user database (in real app, this would be backend API calls)
  private users: User[] = [
    {
      id: '1',
      email: 'demo@example.com',
      firstName: 'Demo',
      lastName: 'User',
      createdAt: new Date()
    }
  ];

  constructor() {
    // Check for existing session on service initialization
    this.checkExistingSession();
  }

  private checkExistingSession(): void {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('currentUser');
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        this.currentUserSubject.next(user);
        this.isAuthenticated.set(true);
      } catch (error) {
        this.logout();
      }
    }
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    this.isLoading.set(true);
    
    return of(null).pipe(
      delay(1500), // Simulate API call delay
      map(() => {
        // Mock authentication logic
        const user = this.users.find(u => u.email === credentials.email);
        
        if (!user || credentials.password.length < 6) {
          this.isLoading.set(false);
          throw new Error('Invalid email or password');
        }

        const token = this.generateMockToken();
        const authResponse: AuthResponse = {
          user,
          token,
          message: 'Login successful'
        };

        // Store session data
        localStorage.setItem('authToken', token);
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        this.currentUserSubject.next(user);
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
        const existingUser = this.users.find(u => u.email === userData.email);
        if (existingUser) {
          this.isLoading.set(false);
          throw new Error('User with this email already exists');
        }

        // Create new user
        const newUser: User = {
          id: Date.now().toString(),
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          createdAt: new Date()
        };

        this.users.push(newUser);
        
        const token = this.generateMockToken();
        const authResponse: AuthResponse = {
          user: newUser,
          token,
          message: 'Registration successful'
        };

        // Store session data
        localStorage.setItem('authToken', token);
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        this.currentUserSubject.next(newUser);
        this.isAuthenticated.set(true);
        this.isLoading.set(false);
        
        return authResponse;
      })
    );
  }

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.isAuthenticated.set(false);
  }

  private generateMockToken(): string {
    return btoa(Date.now().toString() + Math.random().toString());
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
}