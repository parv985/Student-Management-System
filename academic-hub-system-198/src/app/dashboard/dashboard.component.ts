import { Component, OnInit, ElementRef, ViewChild, inject, AfterViewInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import Chart from 'chart.js/auto';
import { StudentService } from '../core/services/student.service';
import { CourseService } from '../core/services/course.service';
import { AttendanceService } from '../core/services/attendance.service';
import { MarkService } from '../core/services/mark.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
          <p class="text-slate-500 dark:text-slate-400">
            Welcome back, {{ auth.currentUser()?.name }}!
            <span *ngIf="!auth.isAdmin()"> Here's your personal academic summary.</span>
            <span *ngIf="auth.isAdmin()"> Here's the latest system summary.</span>
          </p>
        </div>
       
      </div>

      <!-- Stats Grid (student: 3 stats; admin: 4 stats) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div *ngFor="let stat of dashboardStats()" class="card p-5">
          <div class="flex items-center gap-4">
            <div [class]="'w-12 h-12 rounded-xl flex items-center justify-center ' + stat.color">
              <lucide-icon [name]="stat.icon" [size]="24" class="text-white"></lucide-icon>
            </div>
            <div>
              <p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ stat.label }}</p>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white">{{ stat.value }}</h3>
            </div>
          </div>
          <div class="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <lucide-icon name="calendar-check" [size]="12"></lucide-icon>
            Updated just now
          </div>
        </div>
      </div>

      <!-- Enrolled Courses Card (Student only) - all courses with clean UI -->
      <div *ngIf="!auth.isAdmin() && enrolledCoursesList().length > 0" class="card p-6">
        <div class="flex items-center gap-2 mb-4">
          <div class="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center">
            <lucide-icon name="book-open" [size]="20" class="text-white"></lucide-icon>
          </div>
          <div>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">Enrolled Courses</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">Your current course enrollments</p>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          <div *ngFor="let course of enrolledCoursesList()" class="group flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-100 dark:border-slate-700/50">
            <div class="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <lucide-icon name="book" [size]="22" class="text-indigo-600 dark:text-indigo-400"></lucide-icon>
            </div>
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-slate-900 dark:text-white truncate">{{ course.name }}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400">{{ course.department }} · {{ course.credits }} credits</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Charts Area -->
        <div class="lg:col-span-2 space-y-6">
          <div class="card p-6">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">
                {{ auth.isAdmin() ? 'Student Enrollment Trends' : 'My Subject-wise Marks' }}
              </h3>
            </div>
            <div class="h-[300px]">
              <canvas #mainChart></canvas>
            </div>
          </div>

          <!-- Admin: Recent Students table | Student: My Attendance Records -->
          <div class="card p-6">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">
                {{ auth.isAdmin() ? 'Recent Students' : 'My Attendance Records' }}
              </h3>
            </div>
            <div class="overflow-x-auto">

              <!-- ADMIN view: recent students -->
              <table *ngIf="auth.isAdmin()" class="w-full text-left">
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr *ngFor="let student of recentStudents()" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td class="py-3 pr-4">
                      <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-500/20 flex items-center justify-center font-bold text-sm flex-shrink-0">
                          {{ getInitials(student.name) }}
                        </div>
                        <div>
                          <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ student.name }}</p>
                          <p class="text-xs text-slate-500">{{ student.email }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="py-3 px-4 text-xs text-slate-500">{{ student.enrollmentDate }}</td>
                    <td class="py-3 pl-4 text-right">
                      <span [class]="getStatusClass(student.status)" class="px-2 py-0.5 rounded-full text-[10px] font-bold">
                        {{ student.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div *ngIf="auth.isAdmin() && recentStudents().length === 0" class="p-8 text-center text-slate-500 text-sm">
                No students registered yet.
              </div>

              <!-- STUDENT view: attendance records -->
              <table *ngIf="!auth.isAdmin()" class="w-full text-left">
                <thead>
                  <tr class="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <th class="px-4 py-3">Date</th>
                    <th class="px-4 py-3">Course</th>
                    <th class="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr *ngFor="let rec of myAttendanceRecords()" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td class="px-4 py-3 text-sm text-slate-700 dark:text-slate-300 font-medium">{{ rec.date }}</td>
                    <td class="px-4 py-3 text-sm text-slate-500">{{ rec.courseName }}</td>
                    <td class="px-4 py-3 text-center">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                        [class]="rec.status === 'Present' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                               : rec.status === 'Absent'  ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                               : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'">
                        {{ rec.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div *ngIf="!auth.isAdmin() && myAttendanceRecords().length === 0" class="p-8 text-center text-slate-500 text-sm">
                No attendance records found.
              </div>

            </div>
          </div>
        </div>

        <!-- Sidebar Activity/Info -->
        <div class="space-y-6">
          <!-- Admin: System Health | Student: My Marks Summary -->
          <div class="card p-6" *ngIf="auth.isAdmin()">
            <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-6">System Health</h3>
            <div class="space-y-6">
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-500">User Activity</span>
                <span class="text-sm font-bold text-emerald-500">Normal</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-500">Database</span>
                <span class="text-sm font-bold text-emerald-500">Connected</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-500">Storage Usage</span>
                <span class="text-sm font-bold text-blue-500">0.5%</span>
              </div>
            </div>
          </div>

          <!-- Student: My Marks Card -->
          <div class="card p-6" *ngIf="!auth.isAdmin()">
            <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-4">My Marks</h3>
            <div class="space-y-3">
              <div *ngFor="let m of myMarksList()" class="flex items-center justify-between">
                <span class="text-sm text-slate-600 dark:text-slate-400 truncate max-w-[120px]">{{ m.courseName }}</span>
                <div class="flex items-center gap-2">
                  <span class="text-sm font-bold text-slate-900 dark:text-white">{{ m.marks }}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                    [class]="m.grade === 'A' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                           : m.grade === 'B' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                           : m.grade === 'C' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                           : m.grade === 'D' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                           : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'">
                    {{ m.grade }}
                  </span>
                </div>
              </div>
              <div *ngIf="myMarksList().length === 0" class="text-sm text-slate-500 text-center py-4">
                No marks recorded yet.
              </div>
            </div>
          </div>

          <div class="card p-6 bg-gradient-to-br from-primary-600 to-indigo-700 text-white border-none shadow-xl shadow-primary-500/20">
            <h4 class="font-bold text-lg leading-tight mb-2">
              {{ auth.isAdmin() ? 'Welcome to SchoolSync!' : 'Keep it up! 🎓' }}
            </h4>
            <p class="text-indigo-100 text-sm leading-relaxed mb-4">
              {{ auth.isAdmin()
                ? 'Manage your academic life with ease. Everything from courses to marks in one place.'
                : 'Track your attendance, check your marks, and stay on top of your academics.' }}
            </p>
            <button class="w-full py-2 bg-white text-primary-600 font-bold rounded-lg hover:bg-indigo-50 transition-colors">
              {{ auth.isAdmin() ? 'Get Started' : 'View Reports' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class DashboardComponent implements OnInit, AfterViewInit {
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private attendanceService = inject(AttendanceService);
  private markService = inject(MarkService);
  auth = inject(AuthService);

  @ViewChild('mainChart') mainChartRef!: ElementRef;
  private mainChartInstance: Chart | null = null;

  /** Resolve the Student record for the logged-in student (null for admin). */
  private myStudentRecord = computed(() => {
    if (this.auth.isAdmin()) return null;
    const email = this.auth.currentUser()?.email?.toLowerCase();
    return this.studentService.allStudents().find(s => s.email.toLowerCase() === email) || null;
  });

  // ── DASHBOARD STATS ─────────────────────────────────────────────────────────

  dashboardStats = computed(() => {
    if (this.auth.isAdmin()) {
      return this.adminStats();
    }
    return this.studentStats();
  });

  private adminStats = computed(() => {
    const students = this.studentService.allStudents();
    const courses = this.courseService.allCourses();
    const attendance = this.attendanceService.allRecords();
    const marks = this.markService.allMarks();
    const rate = attendance.length > 0
      ? Math.round((attendance.filter(r => r.status === 'Present').length / attendance.length) * 100)
      : 100;
    const avgMark = marks.length > 0
      ? Math.round(marks.reduce((acc, m) => acc + m.marks, 0) / marks.length)
      : 0;
    return [
      { label: 'Total Students', value: students.length.toString(), icon: 'users', color: 'bg-blue-500' },
      { label: 'Total Courses', value: courses.length.toString(), icon: 'book-open', color: 'bg-indigo-500' },
      { label: 'Attendance Rate', value: `${rate}%`, icon: 'calendar-check', color: 'bg-emerald-500' },
      { label: 'Avg Grade Score', value: avgMark.toString(), icon: 'graduation-cap', color: 'bg-amber-500' },
    ];
  });

  private studentStats = computed(() => {
    const stu = this.myStudentRecord();
    const attendance = this.attendanceService.allRecords();
    const marks = this.markService.allMarks();

    const myAttendance = stu ? attendance.filter(r => r.studentId === stu.id) : [];
    const myMarks = stu ? marks.filter(m => m.studentId === stu.id) : [];

    const rate = myAttendance.length > 0
      ? Math.round((myAttendance.filter(r => r.status === 'Present').length / myAttendance.length) * 100)
      : 0;
    const avgMark = myMarks.length > 0
      ? Math.round(myMarks.reduce((acc, m) => acc + m.marks, 0) / myMarks.length)
      : 0;

    return [
      { label: 'Attendance Rate', value: myAttendance.length > 0 ? `${rate}%` : 'N/A', icon: 'calendar-check', color: 'bg-emerald-500' },
      { label: 'Avg Grade Score', value: myMarks.length > 0 ? avgMark.toString() : 'N/A', icon: 'graduation-cap', color: 'bg-amber-500' },
      { label: 'Subjects with Marks', value: myMarks.length.toString(), icon: 'file-text', color: 'bg-blue-500' },
      { label: 'Enrolled Courses', value: this.enrolledCoursesCount().toString(), icon: 'book-open', color: 'bg-indigo-500' },
    ];
  });

  enrolledCoursesList = computed(() => {
    const stu = this.myStudentRecord();
    const courses = this.courseService.allCourses();
    if (!stu) return [];
    const ids = Array.isArray(stu.courseId) ? stu.courseId : (stu.courseId ? [stu.courseId] : []);
    return ids.map(id => {
      const course = courses.find(c => c.id === id || c.name === id);
      return course || { id, name: String(id), department: '—', credits: 0, instructor: '—' };
    }) as { id: string; name: string; department: string; credits: number; instructor: string }[];
  });

  private enrolledCoursesCount = computed(() => this.enrolledCoursesList().length);

  // ── STUDENT-SPECIFIC DATA ────────────────────────────────────────────────────

  myAttendanceRecords = computed(() => {
    const stu = this.myStudentRecord();
    if (!stu) return [];
    const courses = this.courseService.allCourses();
    return [...this.attendanceService.allRecords()]
      .filter(r => r.studentId === stu.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(r => ({
        ...r,
        courseName: courses.find(c => c.id === r.courseId)?.name || r.courseId
      }));
  });

  myMarksList = computed(() => {
    const stu = this.myStudentRecord();
    if (!stu) return [];
    const courses = this.courseService.allCourses();
    return this.markService.allMarks()
      .filter(m => m.studentId === stu.id)
      .map(m => ({
        ...m,
        courseName: courses.find(c => c.id === m.courseId)?.name || m.courseId
      }));
  });

  // ── ADMIN-SPECIFIC DATA ──────────────────────────────────────────────────────

  recentStudents = computed(() => {
    return [...this.studentService.allStudents()].reverse().slice(0, 4);
  });

  ngOnInit() { }

  ngAfterViewInit() {
    this.createCharts();
  }

  createCharts() {
    if (!this.mainChartRef) return;
    if (this.mainChartInstance) {
      this.mainChartInstance.destroy();
      this.mainChartInstance = null;
    }

    if (this.auth.isAdmin()) {
      // Admin: enrollment trend line chart
      const students = this.studentService.allStudents();
      const data = [0, 0, 0, 0, 0, students.length];
      this.mainChartInstance = new Chart(this.mainChartRef.nativeElement, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [{
            label: 'Enrollments',
            data: data,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { grid: { display: false }, beginAtZero: true },
            x: { grid: { display: false } }
          }
        }
      });
    } else {
      // Student: subject-wise marks bar chart
      const marks = this.myMarksList();
      const labels = marks.map(m => m.courseName);
      const data = marks.map(m => m.marks);
      this.mainChartInstance = new Chart(this.mainChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: labels.length > 0 ? labels : ['No data yet'],
          datasets: [{
            label: 'Marks',
            data: data.length > 0 ? data : [0],
            backgroundColor: ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#f43f5e'],
            borderRadius: 8,
            borderWidth: 0
          }]
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { grid: { display: false }, beginAtZero: true, max: 100 },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'Active': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'Pending': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      case 'Inactive': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
      default: return 'bg-slate-100 text-slate-700';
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
