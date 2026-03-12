import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { LucideAngularModule, LUCIDE_ICONS, LucideIconProvider } from 'lucide-angular';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  FileText,
  Settings,
  LogOut,
  User,
  Moon,
  Sun,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  Check,
  Plus,
  Minus,
  Trash2,
  Edit2,
  Download,
  Upload,
  Filter,
  ArrowRight,
  ShieldCheck,
  FileBarChart,
  Star
} from 'lucide-angular';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

const icons = {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  FileText,
  Settings,
  LogOut,
  User,
  Moon,
  Sun,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  Check,
  Plus,
  Minus,
  Trash2,
  Edit2,
  Download,
  Upload,
  Filter,
  ArrowRight,
  ShieldCheck,
  FileBarChart,
  Star
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimationsAsync(),
    provideHttpClient(withInterceptors([authInterceptor])),
    importProvidersFrom(MatSnackBarModule, LucideAngularModule),
    {
      provide: LUCIDE_ICONS,
      useFactory: () => new LucideIconProvider(icons),
      multi: true
    }
  ]
};
