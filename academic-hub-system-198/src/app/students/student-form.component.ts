import { Component, inject, signal, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { Student } from '../core/services/student.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">{{ student ? 'Edit Student' : 'Add New Student' }}</h3>
          <button (click)="close.emit()" class="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
            <lucide-icon name="x" [size]="20"></lucide-icon>
          </button>
        </div>
        
        <form [formGroup]="studentForm" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="col-span-2">
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input type="text" formControlName="name" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
            </div>
            
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input type="email" formControlName="email" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
            </div>
            
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
              <input type="text" formControlName="phone" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
            </div>
            
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Course ID</label>
              <input type="text" formControlName="courseId" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
            </div>
            
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Gender</label>
              <select formControlName="gender" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
              <select formControlName="status" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all">
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Enrollment Date</label>
              <input type="date" formControlName="enrollmentDate" class="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent rounded-lg focus:border-primary-500 outline-none transition-all" />
            </div>
          </div>
          
          <div class="pt-4 flex items-center justify-end gap-3">
            <button type="button" (click)="close.emit()" class="px-6 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Cancel</button>
            <button type="submit" [disabled]="studentForm.invalid" class="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition-all disabled:opacity-50">Save Student</button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class StudentFormComponent implements OnInit {
  private fb = inject(FormBuilder);

  @Input() student: Student | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  studentForm = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    courseId: ['', [Validators.required]],
    gender: ['Male', [Validators.required]],
    status: ['Active', [Validators.required]],
    enrollmentDate: [new Date().toISOString().split('T')[0], [Validators.required]]
  });

  ngOnInit() {
    if (this.student) {
      this.studentForm.patchValue({
        name: this.student.name,
        email: this.student.email,
        phone: this.student.phone,
        courseId: this.student.courseId,
        gender: this.student.gender,
        status: this.student.status,
        enrollmentDate: this.student.enrollmentDate
      });
    }
  }

  onSubmit() {
    if (this.studentForm.valid) {
      this.save.emit(this.studentForm.value);
    }
  }
}
