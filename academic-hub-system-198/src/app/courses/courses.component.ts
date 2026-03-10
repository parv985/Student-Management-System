import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Course, CourseService } from '../core/services/course.service';
import { AuthService } from '../core/services/auth.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NotificationService } from '../shared/services/notification.service';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Course Management</h1>
          <p class="text-slate-500 dark:text-slate-400">Manage all available courses and departments.</p>
        </div>
        <button *ngIf="auth.isAdmin()" (click)="toggleForm()" class="btn btn-primary gap-2">
          <lucide-icon name="plus" [size]="18"></lucide-icon>
          Add Course
        </button>
      </div>

      <!-- Add/Edit Course Form (Modal) -->
      <div *ngIf="showForm()" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
        <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
          <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">{{ editingCourse() ? 'Edit Course' : 'Add New Course' }}</h3>
            <button (click)="toggleForm()" class="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
              <lucide-icon name="x" [size]="20"></lucide-icon>
            </button>
          </div>
          
          <form [formGroup]="courseForm" (ngSubmit)="onSave()" class="p-6 space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Course ID</label>
                <input type="text" formControlName="id" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Course Name</label>
                <input type="text" formControlName="name" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
              </div>
              <div>
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Department</label>
                <input type="text" formControlName="department" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
              </div>
              <div>
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Credits</label>
                <input type="number" formControlName="credits" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Instructor</label>
                <input type="text" formControlName="instructor" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
              </div>
            </div>
            
            <div class="pt-4 flex items-center justify-end gap-3">
              <button type="button" (click)="toggleForm()" class="px-6 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Cancel</button>
              <button type="submit" [disabled]="courseForm.invalid" class="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition-all disabled:opacity-50">Save Course</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Courses Table -->
      <div class="card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4">ID</th>
                <th class="px-6 py-4">Course Name</th>
                <th class="px-6 py-4">Department</th>
                <th class="px-6 py-4">Credits</th>
                <th class="px-6 py-4">Instructor</th>
                <th class="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr *ngFor="let course of courses()" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td class="px-6 py-4 font-bold text-slate-900 dark:text-white">{{ course.id }}</td>
                <td class="px-6 py-4 text-slate-600 dark:text-slate-300">{{ course.name }}</td>
                <td class="px-6 py-4 text-slate-500">{{ course.department }}</td>
                <td class="px-6 py-4 text-slate-500">{{ course.credits }}</td>
                <td class="px-6 py-4 text-slate-500">{{ course.instructor }}</td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <button *ngIf="auth.isAdmin()" (click)="onEdit(course)" class="p-2 text-slate-400 hover:text-primary-600 transition-colors">
                      <lucide-icon name="edit-2" [size]="16"></lucide-icon>
                    </button>
                    <button *ngIf="auth.isAdmin()" (click)="onDelete(course.id)" class="p-2 text-slate-400 hover:text-rose-600 transition-colors">
                      <lucide-icon name="trash-2" [size]="16"></lucide-icon>
                    </button>
                    <lucide-icon *ngIf="!auth.isAdmin()" name="arrow-right" [size]="16" class="text-slate-300"></lucide-icon>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CoursesComponent implements OnInit {
  private courseService = inject(CourseService);
  private notify = inject(NotificationService);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  courses = this.courseService.allCourses;
  showForm = signal(false);
  editingCourse = signal<Course | null>(null);

  courseForm = this.fb.group({
    id: ['', [Validators.required]],
    name: ['', [Validators.required]],
    department: ['', [Validators.required]],
    credits: [3, [Validators.required, Validators.min(1)]],
    instructor: ['', [Validators.required]]
  });

  ngOnInit() {}

  toggleForm() {
    this.showForm.set(!this.showForm());
    if (!this.showForm()) {
      this.editingCourse.set(null);
      this.courseForm.reset({ credits: 3 });
      this.courseForm.get('id')?.enable();
    }
  }

  onEdit(course: Course) {
    this.editingCourse.set(course);
    this.courseForm.patchValue(course);
    this.courseForm.get('id')?.disable();
    this.showForm.set(true);
  }

  onSave() {
    if (this.courseForm.valid) {
      const rawValues = this.courseForm.getRawValue() as Course;
      if (this.editingCourse()) {
        this.courseService.updateCourse(this.editingCourse()!.id, rawValues);
        this.notify.success('Course updated successfully!');
      } else {
        this.courseService.addCourse(rawValues);
        this.notify.success('Course added successfully!');
      }
      this.toggleForm();
    }
  }

  onDelete(id: string) {
    if (confirm('Delete this course?')) {
      this.courseService.deleteCourse(id);
      this.notify.success('Course deleted!');
    }
  }
}
