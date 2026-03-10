import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="h-full flex flex-col items-center justify-center space-y-4">
      <div class="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 text-primary-600 rounded-full flex items-center justify-center">
        <lucide-icon name="arrow-right" [size]="32"></lucide-icon>
      </div>
      <div class="text-center max-w-md">
        <h2 class="text-2xl font-bold text-slate-900 dark:text-white">Under Construction</h2>
        <p class="mt-2 text-slate-500 dark:text-slate-400">
          This feature is being developed. Please continue prompting to fill in this page contents if you want it!
        </p>
        <button 
          (click)="goHome()"
          class="mt-6 px-6 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  `
})
export class PlaceholderComponent {
  private router = inject(Router);

  goHome() {
    this.router.navigate(['/dashboard']);
  }
}
