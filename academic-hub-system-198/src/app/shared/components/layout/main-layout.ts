import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../../core/services/auth.service';
import { StudentService } from '../../../core/services/student.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    <div class="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <!-- Sidebar -->
      <aside 
        class="fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 transform lg:translate-x-0 lg:static lg:inset-0"
        [class.-translate-x-full]="!sidebarOpen()"
      >
        <div class="flex flex-col h-full">
          <!-- Logo -->
          <div class="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                <lucide-icon name="graduation-cap" [size]="20"></lucide-icon>
              </div>
              <span class="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-400">
                SchoolSync
              </span>
            </div>
          </div>

          <!-- Menu -->
          <nav class="flex-1 overflow-y-auto p-4 space-y-1">
            <ng-container *ngFor="let item of menuItems()">
              <a 
                [routerLink]="item.path" 
                routerLinkActive="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400"
                class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <lucide-icon [name]="item.icon" [size]="20"></lucide-icon>
                <span class="font-medium text-sm">{{ item.label }}</span>
              </a>
            </ng-container>
          </nav>

          <!-- Footer/Logout -->
          <div class="p-4 border-t border-slate-200 dark:border-slate-800">
            <button 
              (click)="onLogout()"
              class="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
            >
              <lucide-icon name="log-out" [size]="20"></lucide-icon>
              <span class="font-medium text-sm">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <!-- Overlay for mobile -->
      <div 
        *ngIf="sidebarOpen()" 
        (click)="toggleSidebar()" 
        class="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
      ></div>

      <!-- Main Content -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- Top Navbar -->
        <header class="h-16 flex items-center justify-between px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div class="flex items-center gap-4">
            <button (click)="toggleSidebar()" class="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
              <lucide-icon name="menu" [size]="20"></lucide-icon>
            </button>
            <div class="sm:block text-slate-500 font-semibold text-sm">
              Student Management System
            </div>
          </div>

          <div class="flex items-center gap-4">
            <!-- Theme Toggle -->
            <button 
              (click)="theme.toggleDarkMode()"
              class="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <lucide-icon [name]="theme.darkMode() ? 'sun' : 'moon'" [size]="20"></lucide-icon>
            </button>

            <!-- User Profile (clickable) -->
            <button 
              (click)="toggleProfile()"
              class="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <div class="text-right hidden sm:block">
                <p class="text-sm font-semibold text-slate-900 dark:text-white leading-none">
                  {{ auth.currentUser()?.name }}
                </p>
                <p class="text-xs text-slate-500 mt-1 capitalize">
                  {{ auth.currentUser()?.role }}
                </p>
              </div>
              
              <!-- Initials Avatar -->
              <div class="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-500/20 flex items-center justify-center font-bold text-sm">
                {{ getInitials(auth.currentUser()?.name || '') }}
              </div>
            </button>
          </div>
        </header>

        <!-- Page View -->
        <main class="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Profile Modal Overlay -->
      <div 
        *ngIf="profileOpen()" 
        class="fixed inset-0 z-50 flex items-start justify-end pt-16 pr-4"
        (click)="closeProfile()"
      >
        <!-- Profile Card -->
        <div 
          class="relative w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          (click)="$event.stopPropagation()"
        >
          <!-- Header gradient -->
          <div class="h-24 bg-gradient-to-br from-primary-600 to-indigo-700"></div>

          <!-- Avatar -->
          <div class="flex justify-center -mt-10 px-6">
            <div class="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-4 border-white dark:border-slate-900 flex items-center justify-center font-bold text-2xl shadow-lg">
              {{ getInitials(auth.currentUser()?.name || '') }}
            </div>
          </div>

          <!-- Info -->
          <div class="px-6 pb-6 text-center">
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mt-3">{{ auth.currentUser()?.name }}</h2>
            <span class="inline-block px-3 py-0.5 rounded-full text-xs font-bold mt-1 capitalize"
              [class]="auth.currentUser()?.role === 'admin' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'"
            >
              {{ auth.currentUser()?.role }}
            </span>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-2">{{ auth.currentUser()?.email }}</p>

            <!-- Student details if applicable -->
            <ng-container *ngIf="auth.currentUser()?.role === 'student' && studentRecord() as s">
              <div class="mt-4 space-y-2 text-left border-t border-slate-100 dark:border-slate-800 pt-4">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Student ID</span>
                  <span class="font-semibold text-slate-900 dark:text-white">{{ s.id }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Course</span>
                  <span class="font-semibold text-slate-900 dark:text-white">{{ s.courseId }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Phone</span>
                  <span class="font-semibold text-slate-900 dark:text-white">{{ s.phone || '—' }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Status</span>
                  <span class="font-semibold" [class]="s.status === 'Active' ? 'text-emerald-600' : 'text-amber-600'">{{ s.status }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Enrolled On</span>
                  <span class="font-semibold text-slate-900 dark:text-white">{{ s.enrollmentDate }}</span>
                </div>
              </div>
            </ng-container>

            <!-- Admin details -->
            <ng-container *ngIf="auth.currentUser()?.role === 'admin'">
              <div class="mt-4 space-y-2 text-left border-t border-slate-100 dark:border-slate-800 pt-4">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Role</span>
                  <span class="font-semibold text-indigo-600">System Administrator</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Access</span>
                  <span class="font-semibold text-emerald-600">Full Access</span>
                </div>
              </div>
            </ng-container>

            <button 
              (click)="onLogout()"
              class="mt-5 w-full py-2.5 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 font-bold text-sm hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors flex items-center justify-center gap-2"
            >
              <lucide-icon name="log-out" [size]="16"></lucide-icon>
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class LayoutComponent {
  theme = inject(ThemeService);
  auth = inject(AuthService);
  private studentService = inject(StudentService);
  router = inject(Router);

  sidebarOpen = signal(false);
  profileOpen = signal(false);

  studentRecord = () => {
    const user = this.auth.currentUser();
    if (!user || user.role !== 'student') return null;
    return this.studentService.allStudents().find(s => s.email === user.email) || null;
  };

  menuItems = computed(() => {
    const isAdmin = this.auth.isAdmin();
    const all = [
      { label: 'Dashboard', icon: 'layout-dashboard', path: '/dashboard' },
      { label: 'Students', icon: 'users', path: '/students', adminOnly: true },
      { label: 'Courses', icon: 'book-open', path: '/courses', adminOnly: true },
      { label: 'Attendance', icon: 'calendar-check', path: '/attendance' },
      { label: 'Marks', icon: 'graduation-cap', path: '/marks' },
      { label: 'Reports', icon: 'file-bar-chart', path: '/reports' },
    ];
    return all.filter(item => isAdmin || !item.adminOnly);
  });

  toggleSidebar() {
    this.sidebarOpen.update(v => !v);
  }

  toggleProfile() {
    this.profileOpen.update(v => !v);
  }

  closeProfile() {
    this.profileOpen.set(false);
  }

  getInitials(name: string): string {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }

  onLogout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
