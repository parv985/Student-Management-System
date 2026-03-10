import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { AttendanceService } from '../core/services/attendance.service';
import { StudentService } from '../core/services/student.service';
import { CourseService } from '../core/services/course.service';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../shared/services/notification.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">
            {{ auth.isAdmin() ? 'Attendance Management' : 'My Attendance' }}
          </h1>
          <p class="text-slate-500 dark:text-slate-400">
            {{ auth.isAdmin() ? 'Mark and view student attendance.' : 'View your attendance records.' }}
          </p>
        </div>
        <!-- Course + Date filter (Admin only) -->
        <div *ngIf="auth.isAdmin()" class="flex items-center gap-2">
          <input type="date" [(ngModel)]="currentDate" (change)="loadRecords()" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500" />
          <select [(ngModel)]="selectedCourseId" (change)="loadRecords()" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500">
            <option *ngFor="let course of courses()" [value]="course.id">{{ course.name }}</option>
          </select>
        </div>
      </div>

      <!-- ADMIN VIEW: full attendance sheet with marks -->
      <div *ngIf="auth.isAdmin()" class="card overflow-hidden">
        <div class="card-header flex items-center justify-between">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Attendance Sheet</h3>
          <span class="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-1 rounded-full uppercase font-bold tracking-wider">{{ currentDate }}</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4">Student</th>
                <th class="px-6 py-4">Enrolled Course</th>
                <th class="px-6 py-4">Status</th>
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
                <td class="px-6 py-4 text-xs text-slate-500">{{ student.courseId }}</td>
                <td class="px-6 py-4">
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" [class]="getStatusClass(getStudentAttendance(student.id))">
                    {{ getStudentAttendance(student.id) || 'Not Marked' }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button (click)="mark(student.id, 'Present')" class="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors" title="Mark Present">
                      <lucide-icon name="check" [size]="16"></lucide-icon>
                    </button>
                    <button (click)="mark(student.id, 'Absent')" class="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors" title="Mark Absent">
                      <lucide-icon name="x" [size]="16"></lucide-icon>
                    </button>
                    <button (click)="mark(student.id, 'Late')" class="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors" title="Mark Late">
                      <lucide-icon name="sun" [size]="16"></lucide-icon>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="filteredStudents().length === 0" class="p-12 text-center">
            <lucide-icon name="calendar-check" class="mx-auto text-slate-300 mb-4" [size]="48"></lucide-icon>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">No students found.</h3>
          </div>
        </div>
      </div>

      <!-- STUDENT VIEW: own attendance history -->
      <div *ngIf="!auth.isAdmin()" class="card overflow-hidden">
        <div class="card-header">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Your Attendance History</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4">Date</th>
                <th class="px-6 py-4">Course</th>
                <th class="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr *ngFor="let record of myAttendanceRecords()" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td class="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">{{ record.date }}</td>
                <td class="px-6 py-4 text-sm text-slate-500">{{ record.courseId }}</td>
                <td class="px-6 py-4">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold" [class]="getStatusClass(record.status)">
                    {{ record.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="myAttendanceRecords().length === 0" class="p-12 text-center">
            <lucide-icon name="calendar-check" class="mx-auto text-slate-300 mb-4" [size]="48"></lucide-icon>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">No attendance records yet.</h3>
            <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Your attendance will appear here once marked by admin.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AttendanceComponent implements OnInit {
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private attendanceService = inject(AttendanceService);
  private notify = inject(NotificationService);
  auth = inject(AuthService);

  courses = this.courseService.allCourses;
  selectedCourseId = '';
  currentDate = new Date().toISOString().split('T')[0];

  // Admin: sees all students
  filteredStudents = computed(() => {
    if (this.auth.isAdmin()) {
      return this.studentService.allStudents();
    }
    return this.studentService.allStudents().filter(s => s.courseId === this.selectedCourseId);
  });

  // Student: own attendance records across all dates, sorted newest first
  myAttendanceRecords = computed(() => {
    const user = this.auth.currentUser();
    if (!user || user.role !== 'student') return [];
    const myStudent = this.studentService.allStudents().find(s => s.email === user.email);
    if (!myStudent) return [];
    return this.attendanceService.allRecords()
      .filter(r => r.studentId === myStudent.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  });

  ngOnInit() {
    if (this.courses().length > 0) {
      this.selectedCourseId = this.courses()[0].id;
    }
  }

  loadRecords() {
    // Computed handles this automatically
  }

  getStudentAttendance(studentId: string) {
    const record = this.attendanceService.allRecords().find(r =>
      r.studentId === studentId &&
      r.courseId === this.selectedCourseId &&
      r.date === this.currentDate
    );
    return record?.status;
  }

  mark(studentId: string, status: any) {
    this.attendanceService.markAttendance({
      studentId,
      courseId: this.selectedCourseId,
      date: this.currentDate,
      status
    });
    this.notify.success(`Marked ${status}`);
  }

  getStatusClass(status: string | undefined) {
    switch (status) {
      case 'Present': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'Absent': return 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400';
      case 'Late': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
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
}
