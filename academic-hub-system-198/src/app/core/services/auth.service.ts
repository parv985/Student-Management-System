import { Injectable, signal, computed } from '@angular/core';

export type UserRole = 'admin' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  photoUrl?: string;
}

// Fixed Admin Credentials
const ADMIN_EMAIL = 'admin123@edu.in';
const ADMIN_PASS = 'admin@123';
const ADMIN_USER: User = {
  id: 'admin-fixed',
  name: 'System Admin',
  email: ADMIN_EMAIL,
  password: ADMIN_PASS,
  role: 'admin'
};

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private users = signal<User[]>(this.loadUsers());
  currentUser = signal<User | null>(this.loadCurrentUser());
  isLoggedIn = computed(() => !!this.currentUser());
  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  constructor() {
    // Ensure fixed admin is always in the users list
    this.ensureAdmin();
  }

  /** Load registered users from localStorage, always including the fixed admin. */
  private loadUsers(): User[] {
    try {
      const stored = localStorage.getItem('registeredUsers');
      const users: User[] = stored ? JSON.parse(stored) : [];
      // Remove any previously saved admin entry (we always use the hardcoded one)
      const withoutAdmin = users.filter(u => u.email !== ADMIN_EMAIL);
      return [ADMIN_USER, ...withoutAdmin];
    } catch {
      return [ADMIN_USER];
    }
  }

  /** Load current user from localStorage. */
  private loadCurrentUser(): User | null {
    try {
      const stored = localStorage.getItem('currentUser');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  /** Keep the admin record consistent in persistent storage. */
  private ensureAdmin() {
    const list = this.users();
    if (!list.some(u => u.email === ADMIN_EMAIL)) {
      this.users.update(all => [ADMIN_USER, ...all]);
    }
    this.saveUsers();
  }

  signup(user: Omit<User, 'id'>) {
    // Students only — admins cannot self-register
    if (user.role === 'admin') {
      throw new Error('Admins cannot sign up. Please contact the system owner.');
    }

    // Check that the email has been pre-registered by an admin in the student records
    let preRegistered = false;
    try {
      const studentRecords: { email: string }[] = JSON.parse(localStorage.getItem('studentRecords') || '[]');
      preRegistered = studentRecords.some(s => s.email.trim().toLowerCase() === user.email.trim().toLowerCase());
    } catch {
      preRegistered = false;
    }
    if (!preRegistered) {
      throw new Error('Your email is not registered by the admin. Please contact your institution to be added first.');
    }

    if (this.users().some(u => u.email === user.email)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser: User = {
      ...user,
      id: Math.random().toString(36).substr(2, 9)
    };

    this.users.update(all => [...all, newUser]);
    this.saveUsers();
    return newUser;
  }

  login(email: string, password: string, role: UserRole): User {
    const trimEmail = email.trim().toLowerCase();
    const trimPass = password.trim();

    // Special case: fixed admin login
    if (
      role === 'admin' &&
      trimEmail === ADMIN_EMAIL.toLowerCase() &&
      trimPass === ADMIN_PASS
    ) {
      this.currentUser.set(ADMIN_USER);
      localStorage.setItem('currentUser', JSON.stringify(ADMIN_USER));
      return ADMIN_USER;
    }

    // Regular student login
    const user = this.users().find(
      u =>
        u.email.trim().toLowerCase() === trimEmail &&
        u.password === trimPass &&
        u.role === role
    );

    if (!user) {
      if (role === 'admin') {
        throw new Error('Invalid admin credentials.');
      }
      throw new Error('Invalid email, password, or role. Please try again.');
    }

    this.currentUser.set(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    return user;
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem('currentUser');
  }

  private saveUsers() {
    // Save all users except the fixed admin (we always re-inject it on load)
    const toSave = this.users().filter(u => u.email !== ADMIN_EMAIL);
    localStorage.setItem('registeredUsers', JSON.stringify(toSave));
  }
}
