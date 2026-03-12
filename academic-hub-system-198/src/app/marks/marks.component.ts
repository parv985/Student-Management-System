import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { MarkService } from '../core/services/mark.service';
import { Student, StudentService } from '../core/services/student.service';
import { CourseService } from '../core/services/course.service';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../shared/services/notification.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-marks',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">
            {{ auth.isAdmin() ? 'Marks & Grades' : 'My Marks & Grades' }}
          </h1>
          <p class="text-slate-500 dark:text-slate-400">
            {{ auth.isAdmin() ? 'View and enter student performance marks.' : 'View your academic performance.' }}
          </p>
        </div>
      
      <!-- Course filter (Admin only) -->
      <div *ngIf="auth.isAdmin()" class="flex items-center gap-2">
          <select [ngModel]="selectedCourseId()" (ngModelChange)="selectedCourseId.set($event)" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500">
            <option *ngFor="let course of courses()" [value]="course.id">{{ course.name }}</option>
          </select>
        </div>
      </div>

      <!-- ADMIN VIEW: all students with editable marks -->
      <div *ngIf="auth.isAdmin()" class="card overflow-hidden">
        <div class="card-header">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Student Marks Sheet</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4">Student</th>
                <th class="px-6 py-4">Enrolled Course</th>
                <th class="px-6 py-4">Marks (/100)</th>
                <th class="px-6 py-4">Grade</th>
                <th class="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr *ngFor="let student of filteredStudents()" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-500/20 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {{ getInitials(student.name) }}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ student.name }}</p>
                      <p class="text-xs text-slate-500">{{ student.id }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 text-sm text-slate-500">{{ selectedCourseLabel() }}</td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      [(ngModel)]="studentMarksMap[student.id]"
                      class="w-16 px-2 py-1 bg-slate-50 dark:bg-slate-800 border-none rounded text-sm focus:ring-1 focus:ring-primary-500"
                      min="0" max="100"
                    />
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span
                    [class]="getGradeClass(getMarkRecord(student.id)?.grade)"
                    class="px-2.5 py-0.5 rounded-full text-xs font-bold"
                  >
                    {{ getMarkRecord(student.id)?.grade || '-' }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <button (click)="saveMark(student.id)" class="px-4 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-lg transition-colors">
                    Save Mark
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="filteredStudents().length === 0" class="p-12 text-center">
            <lucide-icon name="graduation-cap" class="mx-auto text-slate-300 mb-4" [size]="48"></lucide-icon>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">No students found.</h3>
          </div>
        </div>
      </div>

      <!-- STUDENT VIEW: own marks (read-only) -->
      <div *ngIf="!auth.isAdmin()" class="card overflow-hidden">
        <div class="card-header">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Your Marks & Grades</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4">Course</th>
                <th class="px-6 py-4">Course Name</th>
                <th class="px-6 py-4">Marks (/100)</th>
                <th class="px-6 py-4">Grade</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr *ngFor="let mark of myMarks()" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 font-mono">{{ mark.courseId }}</td>
                <td class="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">{{ mark.courseName }}</td>
                <td class="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">{{ mark.marks }}</td>
                <td class="px-6 py-4">
                  <span [class]="getGradeClass(mark.grade)" class="px-2.5 py-0.5 rounded-full text-xs font-bold">
                    {{ mark.grade || '-' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="myMarks().length === 0" class="p-12 text-center">
            <lucide-icon name="graduation-cap" class="mx-auto text-slate-300 mb-4" [size]="48"></lucide-icon>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">No marks recorded yet.</h3>
            <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Your marks will appear here once entered by admin.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class MarksComponent implements OnInit {
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private markService = inject(MarkService);
  private notify = inject(NotificationService);
  auth = inject(AuthService);

  courses = this.courseService.allCourses;
  selectedCourseId = signal('');
  studentMarksMap: Record<string, number> = {};

  // Admin: all students visible
  filteredStudents = computed((): Student[] => {
    const selected = this.selectedCourseId();
    if (!selected) return [];
    return this.studentService.allStudents().filter(s => {
      const ids = Array.isArray(s.courseId) ? s.courseId : (s.courseId ? [s.courseId] : []);
      return ids.includes(selected);
    });
  });

  // Student: their own marks across all courses (read-only) with course name
  myMarks = computed(() => {
    const user = this.auth.currentUser();
    if (!user || user.role !== 'student') return [];
    const myStudent = this.studentService.allStudents().find(s => s.email === user.email);
    if (!myStudent) return [];
    const courses = this.courseService.allCourses();
    return this.markService.allMarks()
      .filter(m => m.studentId === myStudent.id)
      .map(m => ({
        ...m,
        courseName: courses.find(c => c.id === m.courseId)?.name || m.courseId
      }));
  });

  ngOnInit() {
    if (this.courses().length > 0) {
      this.selectedCourseId.set(this.courses()[0].id);
    }
  }

  getMarkRecord(studentId: string) {
    const selected = this.selectedCourseId();
    return this.markService.allMarks().find(m => m.studentId === studentId && m.courseId === selected);
  }

  saveMark(studentId: string) {
    const marks = this.studentMarksMap[studentId];
    if (marks === undefined || marks < 0 || marks > 100) {
      this.notify.error('Invalid marks value!');
      return;
    }
    this.markService.addMark({
      studentId,
      courseId: this.selectedCourseId(),
      marks
    });
    this.notify.success('Mark saved!');
  }

  getGradeClass(grade: string | undefined) {
    switch (grade) {
      case 'A': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'B': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'C': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400';
      case 'D': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      case 'F': return 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  }

  getInitials(name: string): string {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }

  selectedCourseLabel(): string {
    const selected = this.selectedCourseId();
    const course = this.courses().find(c => c.id === selected);
    if (!course) return selected || '—';
    return `${course.name} (${course.id})`;
  }

  formatCourses(courseIds: string | string[]): string {
    if (!courseIds) return 'N/A';
    const courses = this.courseService.allCourses();
    const ids = Array.isArray(courseIds) ? courseIds : [courseIds];
    return ids.map(id => {
      const course = courses.find(c => c.id === id);
      return course ? `${course.name} (${id})` : id;
    }).join(', ');
  }
}
