import { Component, inject, signal, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService, UserRole } from '../core/services/auth.service';
import { ThemeService } from '../shared/services/theme.service';

@Component({
  selector: 'app-signup',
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
              Join the future of <span class="text-primary-200">education.</span>
            </h1>
            <p class="text-primary-100 text-lg leading-relaxed max-w-md">
              A smarter way to manage academic records, attendance, and progress.
            </p>
          </div>
          
          <!-- Abstract shapes -->
          <div class="absolute -bottom-20 -left-20 w-80 h-80 bg-primary-400/20 rounded-full blur-3xl"></div>
        </div>

        <!-- Right: Signup Form -->
        <div class="flex flex-col justify-center p-8 sm:p-12 lg:p-16 relative overflow-y-auto">
          <!-- Theme Toggle -->
          <button 
            (click)="theme.toggleDarkMode()"
            class="absolute top-8 right-8 p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <lucide-icon [name]="theme.darkMode() ? 'sun' : 'moon'" [size]="20"></lucide-icon>
          </button>

          <div class="w-full max-w-sm mx-auto">
            <div class="text-center mb-8">
              <h2 class="text-3xl font-bold text-slate-900 dark:text-white">Create Account</h2>
              <p class="mt-2 text-slate-500 dark:text-slate-400">Fill in the details to register as a student.</p>
            </div>

            <form [formGroup]="signupForm" (ngSubmit)="onSubmit()" class="space-y-4">

              <div>
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                <input 
                  type="text" 
                  formControlName="name"
                  placeholder="John Doe"
                  class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-xl focus:border-primary-500 transition-all outline-none text-slate-900 dark:text-white"
                  [class.border-rose-500]="isFieldInvalid('name')"
                />
                <p *ngIf="isFieldInvalid('name')" class="mt-1 text-xs text-rose-500">Full name is required.</p>
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  formControlName="email"
                  placeholder="name&#64;institution.edu"
                  class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-xl focus:border-primary-500 transition-all outline-none text-slate-900 dark:text-white"
                  [class.border-rose-500]="isFieldInvalid('email')"
                />
                <p *ngIf="isFieldInvalid('email')" class="mt-1 text-xs text-rose-500">A valid email is required.</p>
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                <input 
                  type="password" 
                  formControlName="password"
                  placeholder="••••••••"
                  class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-xl focus:border-primary-500 transition-all outline-none text-slate-900 dark:text-white"
                  [class.border-rose-500]="isFieldInvalid('password')"
                />
                <p *ngIf="isFieldInvalid('password')" class="mt-1 text-xs text-rose-500">Password must be at least 6 characters.</p>
              </div>

              <div *ngIf="successMsg()" class="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-medium">
                {{ successMsg() }}
              </div>

              <div *ngIf="error()" class="p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-600 text-xs font-medium">
                {{ error() }}
              </div>

              <button 
                type="submit" 
                [disabled]="isLoading"
                class="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-70 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                {{ isLoading ? 'Creating account...' : 'Sign Up' }}
              </button>
            </form>

            <div class="mt-6 text-center">
              <p class="text-sm text-slate-500 dark:text-slate-400">
                Already have an account? <a routerLink="/login" class="font-bold text-primary-600 hover:text-primary-700 underline underline-offset-4">Log In</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private auth = inject(AuthService);
  private ngZone = inject(NgZone);
  theme = inject(ThemeService);

  signupForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  selectedRole = signal<UserRole>('student');
  isLoading = false;
  error = signal<string | null>(null);
  successMsg = signal<string | null>(null);

  onSubmit() {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.error.set(null);
    this.successMsg.set(null);

    try {
      this.auth.signup({
        name: this.signupForm.value.name!,
        email: this.signupForm.value.email!,
        password: this.signupForm.value.password!,
        role: 'student'   // signup is always student
      });

      this.successMsg.set('Account created! Redirecting to login...');
      // Delay so user sees the success message
      setTimeout(() => {
        this.ngZone.run(() => {
          this.isLoading = false;
          this.router.navigate(['/login'], { queryParams: { registered: true } });
        });
      }, 1200);
    } catch (err: any) {
      this.isLoading = false;
      this.error.set(err.message || 'Registration failed. Please try again.');
    }
  }

  isFieldInvalid(field: string): boolean {
    const control = this.signupForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }
}
