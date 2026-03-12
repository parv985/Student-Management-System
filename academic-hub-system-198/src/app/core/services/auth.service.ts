import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

export type UserRole = 'admin' | 'student';

export interface User {
  id: number | null;
  email: string;
  name?: string;
  role: UserRole;
}

interface AuthResponseDto {
  token: string;
  role: string;
}

const API_BASE_URL = 'http://localhost:5000/api';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  currentUser = signal<User | null>(null);
  isLoggedIn = computed(() => !!this.currentUser());
  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  constructor(private http: HttpClient) {
    this.initUserFromToken();
  }

  private initUserFromToken() {
    try {
      const token = localStorage.getItem('jwtToken');
      if (!token) {
        this.currentUser.set(null);
        return;
      }
      const payload = JSON.parse(atob(token.split('.')[1]));
      const roleKey = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
      const emailKey = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";
      
      const role = (payload.role || payload[roleKey] || "").toLowerCase() as UserRole;
      const email = payload.email || payload[emailKey] || "";
      const id = payload.sub || null;

      this.currentUser.set({
        id: id ? parseInt(id) : null,
        email: email,
        name: role === 'admin' ? 'System Admin' : email,
        role: role
      });

      // Fetch fresh details from DB
      this.fetchUserDetails();
    } catch {
      this.currentUser.set(null);
    }
  }

  private fetchUserDetails() {
    lastValueFrom(this.http.get<any>(`${API_BASE_URL}/auth/me`))
      .then(user => {
        this.currentUser.set({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role.toLowerCase() as UserRole
        });
      })
      .catch(() => this.logout());
  }

  signup(payload: { name: string; email: string; password: string }): Promise<void> {
    const body = {
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: 'Student'
    };

    return lastValueFrom(
      this.http.post<AuthResponseDto>(`${API_BASE_URL}/auth/register`, body)
    ).then(res => {
      localStorage.setItem('jwtToken', res.token);
      this.initUserFromToken();
    });
  }

  login(email: string, password: string, role: UserRole): Promise<void> {
    const backendRole = role === 'admin' ? 'Admin' : 'Student';

    const body = {
      email,
      password,
      role: backendRole
    };

    return lastValueFrom(
      this.http.post<AuthResponseDto>(`${API_BASE_URL}/auth/login`, body)
    ).then(res => {
      localStorage.setItem('jwtToken', res.token);
      this.initUserFromToken();
    });
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem('jwtToken');
  }
}
