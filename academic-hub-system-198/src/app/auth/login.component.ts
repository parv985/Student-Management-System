import { Component, inject, signal, OnInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService, UserRole } from '../core/services/auth.service';
import { ThemeService } from '../shared/services/theme.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors">
      <div class="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-2 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden" style="min-height:600px">
        
        <!-- Left: Branding -->
        <div class="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-primary-600 to-primary-800 text-white relative overflow-hidden">
          <div class="relative z-10">
            <div class="flex items-center gap-3 mb-12">
              <div class="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                <lucide-icon name="graduation-cap" [size]="24"></lucide-icon>
              </div>
              <span class="text-2xl font-bold tracking-tight">SchoolSync</span>
            </div>
            
            <h1 class="text-4xl font-bold leading-tight mb-6">
              Empowering Education through <span class="text-primary-200">Smart Management.</span>
            </h1>
            <p class="text-primary-100 text-lg leading-relaxed max-w-md">
              A comprehensive system designed to streamline institutional workflows and enhance student success.
            </p>
          </div>

          <!-- Abstract shapes -->
          <div class="absolute -bottom-20 -left-20 w-80 h-80 bg-primary-400/20 rounded-full blur-3xl"></div>
        </div>

        <!-- Right: Login Form -->
        <div class="flex flex-col justify-center p-8 sm:p-12 lg:p-16 relative overflow-y-auto">
          <!-- Theme Toggle -->
          <button 
            (click)="theme.toggleDarkMode()"
            class="absolute top-8 right-8 p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <lucide-icon [name]="theme.darkMode() ? 'sun' : 'moon'" [size]="20"></lucide-icon>
          </button>

          <div class="w-full max-w-sm mx-auto">
            <div class="text-center mb-10">
              <h2 class="text-3xl font-bold text-slate-900 dark:text-white">Sign In</h2>
              <p class="mt-2 text-slate-500 dark:text-slate-400">Welcome back! Please choose your role to log in.</p>
            </div>

            <!-- Role Selection -->
            <div class="grid grid-cols-2 gap-4 mb-6">
              <button 
                type="button" 
                (click)="setRole('student')"
                [class.ring-2]="selectedRole() === 'student'"
                class="flex flex-col items-center p-4 rounded-xl border-2 border-transparent bg-slate-50 dark:bg-slate-800 transition-all hover:bg-slate-100 dark:hover:bg-slate-700"
                [class.border-primary-500]="selectedRole() === 'student'"
              >
                <lucide-icon name="user" class="text-primary-600 mb-2" [size]="24"></lucide-icon>
                <span class="text-sm font-bold text-slate-900 dark:text-white">Student</span>
              </button>
              <button 
                type="button" 
                (click)="setRole('admin')"
                [class.ring-2]="selectedRole() === 'admin'"
                class="flex flex-col items-center p-4 rounded-xl border-2 border-transparent bg-slate-50 dark:bg-slate-800 transition-all hover:bg-slate-100 dark:hover:bg-slate-700"
                [class.border-primary-500]="selectedRole() === 'admin'"
              >
                <lucide-icon name="shield-check" class="text-primary-600 mb-2" [size]="24"></lucide-icon>
                <span class="text-sm font-bold text-slate-900 dark:text-white">Admin</span>
              </button>
            </div>

            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
              <div>
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                <input 
                  type="email" 
                  formControlName="email"
                  placeholder="name&#64;institution.edu"
                  class="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-xl focus:border-primary-500 transition-all outline-none text-slate-900 dark:text-white"
                  [class.border-rose-500]="isFieldInvalid('email')"
                />
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Password</label>
                <input 
                  type="password" 
                  formControlName="password"
                  placeholder="••••••••"
                  class="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-xl focus:border-primary-500 transition-all outline-none text-slate-900 dark:text-white"
                  [class.border-rose-500]="isFieldInvalid('password')"
                />
              </div>

              <div *ngIf="successMsg()" class="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 text-xs font-medium">
                {{ successMsg() }}
              </div>

              <div *ngIf="error()" class="p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-600 text-xs font-medium">
                {{ error() }}
              </div>

              <button 
                type="submit" 
                [disabled]="isLoading"
                class="w-full py-3.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-70 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                {{ isLoading ? 'Signing in...' : 'Sign In' }}
              </button>
            </form>

            <!-- Only show signup link for students -->
            <div *ngIf="selectedRole() === 'student'" class="mt-6 text-center">
              <p class="text-sm text-slate-500 dark:text-slate-400">
                New here? <a routerLink="/signup" class="font-bold text-primary-600 hover:text-primary-700 underline underline-offset-4">Create an account</a>
              </p>
            </div>

            <!-- Admin hint -->
            <div *ngIf="selectedRole() === 'admin'" class="mt-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-medium text-center">
              Use system admin credentials to sign in.
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);
  private ngZone = inject(NgZone);
  theme = inject(ThemeService);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  selectedRole = signal<UserRole>('student');
  isLoading = false;
  error = signal<string | null>(null);
  successMsg = signal<string | null>(null);

  ngOnInit() {
    // If already logged in, redirect to dashboard
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.route.queryParams.subscribe(params => {
      if (params['registered']) {
        this.successMsg.set('Account created successfully! Please log in.');
      }
    });
  }

  setRole(role: UserRole) {
    this.selectedRole.set(role);
    this.error.set(null);
    this.successMsg.set(null);
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.error.set(null);
    this.successMsg.set(null);

    try {
      this.auth.login(
        this.loginForm.value.email!,
        this.loginForm.value.password!,
        this.selectedRole()
      );
      // Login succeeded — navigate to dashboard
      // Use setTimeout(0) so Angular's signal/zone update completes before navigation
      // This prevents the authGuard from seeing the old isLoggedIn() === false state
      this.isLoading = false;
      setTimeout(() => {
        this.ngZone.run(() => {
          this.router.navigate(['/dashboard']);
        });
      }, 0);
    } catch (err: any) {
      // Login failed — show the error message, do NOT navigate
      this.isLoading = false;
      this.error.set(err.message || 'Invalid credentials. Please try again.');
    }
  }

  isFieldInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }
}
