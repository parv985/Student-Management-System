import { Component, inject, computed, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { StudentService } from '../core/services/student.service';
import { CourseService } from '../core/services/course.service';
import { AttendanceService } from '../core/services/attendance.service';
import { MarkService } from '../core/services/mark.service';
import { AuthService } from '../core/services/auth.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Reports &amp; Analytics</h1>
        <p class="text-slate-500 dark:text-slate-400">
          {{ auth.isAdmin() ? 'Comprehensive overview of student performance and attendance.' : 'Your personal academic performance report.' }}
        </p>
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <!-- Card 1 -->
        <div class="card p-5">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center" [class]="auth.isAdmin() ? 'bg-blue-500' : 'bg-indigo-500'">
              <lucide-icon [name]="auth.isAdmin() ? 'users' : 'book-open'" [size]="24" class="text-white"></lucide-icon>
            </div>
            <div>
              <p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ auth.isAdmin() ? 'Total Students' : 'Enrolled Course' }}</p>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white">{{ auth.isAdmin() ? totalStudents() : myEnrolledCourse() }}</h3>
            </div>
          </div>
        </div>

        <!-- Card 2: Attendance Rate -->
        <div class="card p-5">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center">
              <lucide-icon name="calendar-check" [size]="24" class="text-white"></lucide-icon>
            </div>
            <div>
              <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Attendance Rate</p>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white">{{ attendanceRate() }}%</h3>
            </div>
          </div>
        </div>

        <!-- Card 3: Avg Score -->
        <div class="card p-5">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center">
              <lucide-icon name="star" [size]="24" class="text-white"></lucide-icon>
            </div>
            <div>
              <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Avg. Score</p>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white">{{ avgScore() }}</h3>
            </div>
          </div>
        </div>

        <!-- Card 4 -->
        <div class="card p-5">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center">
              <lucide-icon name="book-open" [size]="24" class="text-white"></lucide-icon>
            </div>
            <div>
              <p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ auth.isAdmin() ? 'Total Courses' : 'Subjects with Marks' }}</p>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white">{{ auth.isAdmin() ? totalCourses() : mySubjectsCount() }}</h3>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Attendance Distribution Chart -->
        <div class="card p-6">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-4">
            {{ auth.isAdmin() ? 'Attendance Distribution' : 'My Attendance Distribution' }}
          </h3>
          <div class="h-[240px] flex items-center justify-center">
            <canvas #attendanceChart></canvas>
          </div>
        </div>

        <!-- Grade Distribution Chart -->
        <div class="card p-6">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-4">
            {{ auth.isAdmin() ? 'Grade Distribution' : 'My Grade Distribution' }}
          </h3>
          <div class="h-[240px]">
            <canvas #gradeChart></canvas>
          </div>
        </div>
      </div>

      <!-- Attendance Report Table -->
      <div class="card overflow-hidden">
        <div class="card-header">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">
            {{ auth.isAdmin() ? 'Student Attendance Summary' : 'My Attendance Summary' }}
          </h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4">{{ auth.isAdmin() ? 'Student' : 'Subject' }}</th>
                <th class="px-6 py-4 text-center">Present</th>
                <th class="px-6 py-4 text-center">Absent</th>
                <th class="px-6 py-4 text-center">Late</th>
                <th class="px-6 py-4 text-center">Attendance %</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr *ngFor="let row of attendanceSummary()" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-500/20 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {{ getInitials(row.name) }}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ row.name }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">{{ row.present }}</span>
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">{{ row.absent }}</span>
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">{{ row.late }}</span>
                </td>
                <td class="px-6 py-4 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <div class="w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div class="h-full bg-emerald-500 rounded-full" [style.width.%]="row.percentage"></div>
                    </div>
                    <span class="text-sm font-bold text-slate-700 dark:text-slate-300">{{ row.percentage }}%</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="attendanceSummary().length === 0" class="p-12 text-center">
            <lucide-icon name="calendar-check" class="mx-auto text-slate-300 mb-4" [size]="48"></lucide-icon>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">No attendance records yet.</h3>
          </div>
        </div>
      </div>

      <!-- Marks Report Table -->
      <div class="card overflow-hidden">
        <div class="card-header">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">
            {{ auth.isAdmin() ? 'Student Marks Summary' : 'My Marks Summary' }}
          </h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4">{{ auth.isAdmin() ? 'Student' : 'Subject' }}</th>
                <th class="px-6 py-4">Course</th>
                <th class="px-6 py-4 text-center">Marks (/100)</th>
                <th class="px-6 py-4 text-center">Grade</th>
                <th class="px-6 py-4">Performance</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr *ngFor="let row of marksSummary()" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-500/20 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {{ getInitials(auth.isAdmin() ? row.studentName : row.courseName) }}
                    </div>
                    <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ auth.isAdmin() ? row.studentName : row.courseName }}</p>
                  </div>
                </td>
                <td class="px-6 py-4 text-sm text-slate-500">{{ row.courseName }}</td>
                <td class="px-6 py-4 text-center text-sm font-bold text-slate-900 dark:text-white">{{ row.marks }}</td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-bold" [class]="getGradeClass(row.grade)">
                    {{ row.grade }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <div class="w-24 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div class="h-full rounded-full" [ngClass]="getMarkBarClass(row.marks)" [style.width.%]="row.marks"></div>
                    </div>
                    <span class="text-xs text-slate-500">{{ row.marks }}/100</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="marksSummary().length === 0" class="p-12 text-center">
            <lucide-icon name="graduation-cap" class="mx-auto text-slate-300 mb-4" [size]="48"></lucide-icon>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">No marks recorded yet.</h3>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ReportsComponent implements AfterViewInit {
  auth = inject(AuthService);
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private attendanceService = inject(AttendanceService);
  private markService = inject(MarkService);

  @ViewChild('attendanceChart') attendanceChartRef!: ElementRef;
  @ViewChild('gradeChart') gradeChartRef!: ElementRef;

  private attendanceChart: Chart | null = null;
  private gradeChart: Chart | null = null;

  /** The logged-in student's Student record (null for admin). */
  private myStudentRecord = computed(() => {
    if (this.auth.isAdmin()) return null;
    const email = this.auth.currentUser()?.email?.toLowerCase();
    return this.studentService.allStudents().find(s => s.email.toLowerCase() === email) || null;
  });

  // ── Summary cards ────────────────────────────────────────────────────────────

  totalStudents = computed(() => this.studentService.allStudents().length);
  totalCourses = computed(() => this.courseService.allCourses().length);

  myEnrolledCourse = computed(() => {
    const stu = this.myStudentRecord();
    if (!stu) return '—';
    const stuCourses = Array.isArray(stu.courseId) ? stu.courseId : (stu.courseId ? [stu.courseId] : []);
    if (stuCourses.length > 0) {
      return stuCourses.map(id => this.courseService.allCourses().find(c => c.id === id)?.name || id).join(', ');
    }
    return '—';
  });

  mySubjectsCount = computed(() => {
    const stu = this.myStudentRecord();
    if (!stu) return 0;
    return this.markService.allMarks().filter(m => m.studentId === stu.id).length;
  });

  attendanceRate = computed(() => {
    const records = this.auth.isAdmin()
      ? this.attendanceService.allRecords()
      : (() => {
        const stu = this.myStudentRecord();
        return stu ? this.attendanceService.allRecords().filter(r => r.studentId === stu.id) : [];
      })();
    if (records.length === 0) return 0;
    const present = records.filter(r => r.status === 'Present').length;
    return Math.round((present / records.length) * 100);
  });

  avgScore = computed(() => {
    const marks = this.auth.isAdmin()
      ? this.markService.allMarks()
      : (() => {
        const stu = this.myStudentRecord();
        return stu ? this.markService.allMarks().filter(m => m.studentId === stu.id) : [];
      })();
    if (marks.length === 0) return 0;
    return Math.round(marks.reduce((acc, m) => acc + m.marks, 0) / marks.length);
  });

  // ── Table data ───────────────────────────────────────────────────────────────

  attendanceSummary = computed(() => {
    const allRecords = this.attendanceService.allRecords();
    const courses = this.courseService.allCourses();

    if (this.auth.isAdmin()) {
      const students = this.studentService.allStudents();
      return students.map(s => {
        const sRecords = allRecords.filter(r => r.studentId === s.id);
        const present = sRecords.filter(r => r.status === 'Present').length;
        const absent = sRecords.filter(r => r.status === 'Absent').length;
        const late = sRecords.filter(r => r.status === 'Late').length;
        const total = sRecords.length;
        const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
        return { name: s.name, present, absent, late, total, percentage };
      }).filter(s => s.total > 0);
    } else {
      const stu = this.myStudentRecord();
      if (!stu) return [];
      const enrolledIds = Array.isArray(stu.courseId) ? stu.courseId : (stu.courseId ? [stu.courseId] : []);
      const rows: { name: string; present: number; absent: number; late: number; total: number; percentage: number }[] = [];
      for (const courseId of enrolledIds) {
        const sRecords = allRecords.filter(r => r.studentId === stu.id && r.courseId === courseId);
        const present = sRecords.filter(r => r.status === 'Present').length;
        const absent = sRecords.filter(r => r.status === 'Absent').length;
        const late = sRecords.filter(r => r.status === 'Late').length;
        const total = sRecords.length;
        const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
        const courseName = courses.find(c => c.id === courseId)?.name || courseId;
        rows.push({ name: courseName, present, absent, late, total, percentage });
      }
      return rows;
    }
  });

  marksSummary = computed(() => {
    const courses = this.courseService.allCourses();
    const students = this.studentService.allStudents();

    const marks = this.auth.isAdmin()
      ? this.markService.allMarks()
      : (() => {
        const stu = this.myStudentRecord();
        return stu ? this.markService.allMarks().filter(m => m.studentId === stu.id) : [];
      })();

    return marks.map(m => {
      const student = students.find(s => s.id === m.studentId);
      const course = courses.find(c => c.id === m.courseId);
      return {
        studentName: student?.name || m.studentId,
        courseName: course?.name || m.courseId,
        marks: m.marks,
        grade: m.grade
      };
    });
  });

  // ── Chart data helpers ───────────────────────────────────────────────────────

  private getAttendanceRecordsForChart() {
    if (this.auth.isAdmin()) return this.attendanceService.allRecords();
    const stu = this.myStudentRecord();
    return stu ? this.attendanceService.allRecords().filter(r => r.studentId === stu.id) : [];
  }

  private getMarksForChart() {
    if (this.auth.isAdmin()) return this.markService.allMarks();
    const stu = this.myStudentRecord();
    return stu ? this.markService.allMarks().filter(m => m.studentId === stu.id) : [];
  }

  ngAfterViewInit() {
    setTimeout(() => this.buildCharts(), 100);
  }

  buildCharts() {
    const records = this.getAttendanceRecordsForChart();
    const present = records.filter(r => r.status === 'Present').length;
    const absent = records.filter(r => r.status === 'Absent').length;
    const late = records.filter(r => r.status === 'Late').length;

    if (this.attendanceChartRef) {
      if (this.attendanceChart) this.attendanceChart.destroy();
      this.attendanceChart = new Chart(this.attendanceChartRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Present', 'Absent', 'Late'],
          datasets: [{
            data: [present || 1, absent, late],
            backgroundColor: ['#10b981', '#f43f5e', '#f59e0b'],
            borderWidth: 0,
            hoverOffset: 8
          }]
        },
        options: {
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { padding: 16, font: { size: 12 } }
            }
          },
          cutout: '65%'
        }
      });
    }

    const marks = this.getMarksForChart();
    const gradeCounts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    marks.forEach(m => { if (gradeCounts[m.grade] !== undefined) gradeCounts[m.grade]++; });

    if (this.gradeChartRef) {
      if (this.gradeChart) this.gradeChart.destroy();
      this.gradeChart = new Chart(this.gradeChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: ['A', 'B', 'C', 'D', 'F'],
          datasets: [{
            label: 'Count',
            data: Object.values(gradeCounts),
            backgroundColor: ['#10b981', '#3b82f6', '#6366f1', '#f59e0b', '#f43f5e'],
            borderRadius: 8,
            borderWidth: 0
          }]
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { grid: { display: false }, beginAtZero: true, ticks: { stepSize: 1 } },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }

  getInitials(name: string): string {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  }

  getGradeClass(grade: string): string {
    switch (grade) {
      case 'A': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'B': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'C': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400';
      case 'D': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      case 'F': return 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  }

  getMarkBarClass(marks: number): string {
    if (marks >= 90) return 'bg-emerald-500';
    if (marks >= 80) return 'bg-blue-500';
    if (marks >= 70) return 'bg-indigo-500';
    if (marks >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  }
}
