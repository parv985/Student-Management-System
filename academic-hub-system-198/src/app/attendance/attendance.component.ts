import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { AttendanceService } from '../core/services/attendance.service';
import { Student, StudentService } from '../core/services/student.service';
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
        <!-- Course dropdown (Student only) - no "All Courses" option -->
        <div *ngIf="!auth.isAdmin()" class="flex items-center gap-2">
          <select [ngModel]="studentCourseId()" (ngModelChange)="studentCourseId.set($event)" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500">
            <option *ngFor="let c of studentEnrolledCourses()" [value]="c.id">{{ c.name }}</option>
          </select>
        </div>
        <!-- Course + Date filter (Admin only) -->
        <div *ngIf="auth.isAdmin()" class="flex items-center gap-2">
          <input type="date" [ngModel]="currentDate()" (ngModelChange)="currentDate.set($event)" min="2020-01-01" max="2099-12-31" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500" />
          <select [ngModel]="selectedCourseId()" (ngModelChange)="selectedCourseId.set($event)" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500">
            <option *ngFor="let course of courses()" [value]="course.id">{{ course.name }}</option>
          </select>
        </div>
      </div>

      <!-- ADMIN VIEW: full attendance sheet with marks -->
      <div *ngIf="auth.isAdmin()" class="card overflow-hidden">
        <div class="card-header flex items-center justify-between">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Attendance Sheet</h3>
          <span class="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-1 rounded-full uppercase font-bold tracking-wider">{{ currentDate() }}</span>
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
                <td class="px-6 py-4 text-xs text-slate-500">{{ selectedCourseLabel() }}</td>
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

      <!-- STUDENT VIEW: calendar attendance -->
      <div *ngIf="!auth.isAdmin()" class="card overflow-hidden">
        <div class="card-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Your Attendance</h3>
          <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span class="flex items-center gap-1.5"><span class="w-5 h-5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] flex items-center justify-center">P</span> Present</span>
            <span class="flex items-center gap-1.5"><span class="w-5 h-5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-[10px] flex items-center justify-center">L</span> Late</span>
            <span class="flex items-center gap-1.5"><span class="w-5 h-5 rounded bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-[10px] flex items-center justify-center">A</span> Absent</span>
          </div>
        </div>
        <div class="p-3 sm:p-4">
          <!-- Month navigation -->
          <div class="flex items-center justify-between mb-3">
            <button (click)="prevMonth()" class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors">
              <lucide-icon name="chevron-left" [size]="20"></lucide-icon>
            </button>
            <h4 class="text-base font-bold text-slate-900 dark:text-white">{{ calendarMonthName() }} {{ calendarYear() }}</h4>
            <button (click)="nextMonth()" class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors">
              <lucide-icon name="chevron-right" [size]="20"></lucide-icon>
            </button>
          </div>
          <!-- Calendar grid - compact, narrow width -->
          <div class="grid grid-cols-7 gap-0.5 max-w-[200px] mx-auto text-center">
            <div *ngFor="let d of weekDays" class="text-xs font-semibold text-slate-500 dark:text-slate-400 py-0.5">{{ d }}</div>
            <ng-container *ngFor="let cell of calendarCells()">
              <div *ngIf="cell.empty" class="w-6 h-6 sm:w-7 sm:h-7"></div>
              <div *ngIf="!cell.empty" class="w-6 h-6 sm:w-7 sm:h-7 flex flex-col items-center justify-center rounded text-[10px] sm:text-xs leading-tight"
                [ngClass]="{
                  'bg-slate-100 dark:bg-slate-700/50': cell.isToday,
                  'text-slate-400': !cell.status && !cell.isToday,
                  'text-slate-900 dark:text-white': cell.status || cell.isToday
                }">
                <span class="leading-none">{{ cell.day }}</span>
                <span *ngIf="cell.status" class="mt-px w-4 h-3 rounded font-bold text-[10px] flex items-center justify-center leading-none"
                  [ngClass]="{
                    'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400': cell.status === 'P',
                    'bg-amber-500/20 text-amber-600 dark:text-amber-400': cell.status === 'L',
                    'bg-rose-500/20 text-rose-600 dark:text-rose-400': cell.status === 'A'
                  }">{{ cell.status }}</span>
              </div>
            </ng-container>
          </div>
          <ng-container *ngIf="studentEnrolledCourses().length === 0">
            <div class="mt-6 p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
              You are not enrolled in any courses yet.
            </div>
          </ng-container>
          <ng-container *ngIf="studentEnrolledCourses().length > 0 && myAttendanceRecords().length === 0">
            <div class="mt-6 p-8 text-center">
              <lucide-icon name="calendar-check" class="mx-auto text-slate-300 mb-4" [size]="48"></lucide-icon>
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">No attendance records yet.</h3>
              <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Your attendance will appear here once marked by admin.</p>
            </div>
          </ng-container>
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
  selectedCourseId = signal('');
  currentDate = signal(new Date().toISOString().split('T')[0]);

  // Student: selected course for calendar (no "All Courses")
  studentCourseId = signal('');
  calendarMonth = signal(new Date().getMonth());
  calendarYear = signal(new Date().getFullYear());
  weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  // Student: enrolled courses (for dropdown)
  studentEnrolledCourses = computed(() => {
    const user = this.auth.currentUser();
    if (!user || user.role !== 'student') return [];
    const myStudent = this.studentService.allStudents().find(s => s.email === user.email);
    if (!myStudent) return [];
    const courses = this.courseService.allCourses();
    const ids = Array.isArray(myStudent.courseId) ? myStudent.courseId : (myStudent.courseId ? [myStudent.courseId] : []);
    return ids.map(id => courses.find(c => c.id === id || c.name === id) || { id, name: String(id), department: '', credits: 0, instructor: '' });
  });

  calendarMonthName = computed(() => {
    const names = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return names[this.calendarMonth()];
  });

  calendarCells = computed(() => {
    const user = this.auth.currentUser();
    if (!user || user.role !== 'student') return [];
    const myStudent = this.studentService.allStudents().find(s => s.email === user.email);
    if (!myStudent) return [];
    const month = this.calendarMonth();
    const year = this.calendarYear();
    const filterCourse = this.studentCourseId();
    const records = this.attendanceService.allRecords()
      .filter(r => r.studentId === myStudent.id && filterCourse && r.courseId === filterCourse);
    const statusByDate: Record<string, string> = {};
    records.forEach(r => {
      statusByDate[r.date] = r.status === 'Present' ? 'P' : r.status === 'Late' ? 'L' : 'A';
    });
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPad = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    const today = new Date().toISOString().split('T')[0];
    const cells: { empty: boolean; day?: number; dateStr?: string; status?: string; isToday?: boolean }[] = [];
    for (let i = 0; i < startPad; i++) cells.push({ empty: true });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      cells.push({ empty: false, day: d, dateStr, status: statusByDate[dateStr], isToday: dateStr === today });
    }
    return cells;
  });

  prevMonth() {
    const m = this.calendarMonth();
    const y = this.calendarYear();
    if (m === 0) { this.calendarMonth.set(11); this.calendarYear.set(y - 1); }
    else this.calendarMonth.set(m - 1);
  }

  nextMonth() {
    const m = this.calendarMonth();
    const y = this.calendarYear();
    if (m === 11) { this.calendarMonth.set(0); this.calendarYear.set(y + 1); }
    else this.calendarMonth.set(m + 1);
  }

  // Admin: sees all students
  filteredStudents = computed((): Student[] => {
    const selected = this.selectedCourseId();
    if (!selected) return [];
    return this.studentService.allStudents().filter(s => {
      const ids = Array.isArray(s.courseId) ? s.courseId : (s.courseId ? [s.courseId] : []);
      return ids.includes(selected);
    });
  });

  // Student: own attendance records from admin, all dates, sorted newest first, with course name
  myAttendanceRecords = computed(() => {
    const user = this.auth.currentUser();
    if (!user || user.role !== 'student') return [];
    const myStudent = this.studentService.allStudents().find(s => s.email === user.email);
    if (!myStudent) return [];
    const courses = this.courseService.allCourses();
    return this.attendanceService.allRecords()
      .filter(r => r.studentId === myStudent.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(r => ({
        ...r,
        courseName: courses.find(c => c.id === r.courseId)?.name || r.courseId
      }));
  });

  ngOnInit() {
    if (this.auth.isAdmin() && this.courses().length > 0) {
      this.selectedCourseId.set(this.courses()[0].id);
    }
    const enrolled = this.studentEnrolledCourses();
    if (!this.auth.isAdmin() && enrolled.length > 0 && !this.studentCourseId()) {
      this.studentCourseId.set(enrolled[0].id);
    }
  }

  loadRecords() {
    // Computed handles this automatically
  }

  getStudentAttendance(studentId: string) {
    const selected = this.selectedCourseId();
    const date = this.currentDate();
    const record = this.attendanceService.allRecords().find(r =>
      r.studentId === studentId &&
      r.courseId === selected &&
      r.date === date
    );
    return record?.status;
  }

  mark(studentId: string, status: any) {
    this.attendanceService.markAttendance({
      studentId,
      courseId: this.selectedCourseId(),
      date: this.currentDate(),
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
