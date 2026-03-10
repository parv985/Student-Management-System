import { Component, OnInit, ViewChild, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { Student, StudentService } from '../core/services/student.service';
import { CourseService } from '../core/services/course.service';
import { AuthService } from '../core/services/auth.service';
import { StudentFormComponent } from './student-form.component';
import { NotificationService } from '../shared/services/notification.service';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatButtonModule,
    FormsModule,
    StudentFormComponent
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Student Management</h1>
          <p class="text-slate-500 dark:text-slate-400">View and manage enrolled students.</p>
        </div>
        <div class="flex items-center gap-3">
          <button (click)="exportCSV()" class="btn btn-secondary gap-2">
            <lucide-icon name="download" [size]="18"></lucide-icon>
            Export CSV
          </button>
          <!-- Admin Only Add Button -->
          <button *ngIf="auth.isAdmin()" (click)="openForm()" class="btn btn-primary gap-2">
            <lucide-icon name="plus" [size]="18"></lucide-icon>
            Add Student
          </button>
        </div>
      </div>

      <!-- Table Section -->
      <div class="card overflow-hidden">
        <div class="p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div class="relative max-w-md">
            <lucide-icon name="search" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" [size]="18"></lucide-icon>
            <input 
              type="text" 
              placeholder="Search by name, email or ID..."
              class="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary-500 transition-all"
              (keyup)="applyFilter($event)"
            />
          </div>
        </div>

        <div class="overflow-x-auto">
          <table mat-table [dataSource]="dataSource" matSort class="w-full">
            
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="px-6 py-4"> ID </th>
              <td mat-cell *matCellDef="let student" class="px-6 py-4 !text-sm font-medium"> {{student.id}} </td>
            </ng-container>

            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="px-6 py-4"> Student </th>
              <td mat-cell *matCellDef="let student" class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-500/20 flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {{ getInitials(student.name) }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-900 dark:text-white">{{student.name}}</p>
                    <p class="text-xs text-slate-500">{{student.email}}</p>
                  </div>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="courseName">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="px-6 py-4"> Course </th>
              <td mat-cell *matCellDef="let student" class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400"> {{ getCourseNames(student.courseId) }} </td>
            </ng-container>

            <ng-container matColumnDef="courseId">
              <th mat-header-cell *matHeaderCellDef mat-sort-header class="px-6 py-4"> Course ID </th>
              <td mat-cell *matCellDef="let student" class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400"> {{ getCourseIds(student.courseId) }} </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="px-6 py-4"> Actions </th>
              <td mat-cell *matCellDef="let student" class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <!-- Admin Only Actions -->
                  <ng-container *ngIf="auth.isAdmin()">
                    <button (click)="openForm(student)" class="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
                      <lucide-icon name="edit-2" [size]="16"></lucide-icon>
                    </button>
                    <button (click)="deleteStudent(student.id)" class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors">
                      <lucide-icon name="trash-2" [size]="16"></lucide-icon>
                    </button>
                  </ng-container>
                  <button *ngIf="!auth.isAdmin()" class="p-2 text-slate-400 hover:text-primary-600 rounded-lg">
                    <lucide-icon name="arrow-right" [size]="16"></lucide-icon>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"></tr>
          </table>
          
          <div *ngIf="dataSource.data.length === 0" class="p-12 text-center">
            <lucide-icon name="users" class="mx-auto text-slate-300 mb-4" [size]="48"></lucide-icon>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">No students registered yet.</h3>
            <p class="text-slate-500 dark:text-slate-400">Students added by an administrator will appear here.</p>
          </div>

          <mat-paginator 
            [pageSizeOptions]="[5, 10, 25, 100]" 
            class="!bg-white dark:!bg-slate-900 !border-t !border-slate-100 dark:!border-slate-800"
          ></mat-paginator>
        </div>
      </div>

      <!-- Student Form Modal -->
      <app-student-form 
        *ngIf="showForm()" 
        [student]="selectedStudent()"
        (close)="closeForm()"
        (save)="onSave($event)"
      ></app-student-form>
    </div>
  `,
  styles: [`
    :host ::ng-deep th.mat-header-cell {
      @apply bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider !py-4;
    }
  `]
})
export class StudentsComponent implements OnInit, AfterViewInit {
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  private notify = inject(NotificationService);
  auth = inject(AuthService);

  displayedColumns: string[] = ['id', 'name', 'courseName', 'courseId', 'actions'];
  dataSource = new MatTableDataSource<Student>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  showForm = signal(false);
  selectedStudent = signal<Student | null>(null);

  ngOnInit() {
    this.loadStudents();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadStudents() {
    this.dataSource.data = this.studentService.allStudents();
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'Active': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'Pending': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      case 'Inactive': return 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400';
      default: return 'bg-slate-100 text-slate-700';
    }
  }

  getInitials(name: string): string {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  }

  getCourseNames(courseIds: string | string[]): string {
    if (!courseIds) return 'N/A';
    const courses = this.courseService.allCourses();
    const ids = Array.isArray(courseIds) ? courseIds : [courseIds];
    return ids.map(id => courses.find(c => c.id === id)?.name || id).join(', ');
  }

  getCourseIds(courseIds: string | string[]): string {
    if (!courseIds) return 'N/A';
    return Array.isArray(courseIds) ? courseIds.join(', ') : courseIds;
  }

  openForm(student: Student | null = null) {
    this.selectedStudent.set(student);
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.selectedStudent.set(null);
  }

  onSave(formData: any) {
    if (this.selectedStudent()) {
      const existing = this.studentService.allStudents().find(s => s.email.toLowerCase() === formData.email.toLowerCase() && s.id !== this.selectedStudent()!.id);
      if (existing) {
        this.notify.error('Email already exists in the system!');
        return;
      }
      this.studentService.updateStudent(this.selectedStudent()!.id, formData);
      this.notify.success('Student updated successfully!');
    } else {
      const existing = this.studentService.allStudents().find(s => s.email.toLowerCase() === formData.email.toLowerCase());
      if (existing) {
        this.notify.error('Email already exists in the system!');
        return;
      }
      const photoUrl = `https://i.pravatar.cc/150?u=${formData.email}`;
      this.studentService.addStudent({ ...formData, photoUrl });
      this.notify.success('Student added successfully!');
    }
    this.loadStudents();
    this.closeForm();
  }

  deleteStudent(id: string) {
    if (confirm('Are you sure you want to delete this student?')) {
      this.studentService.deleteStudent(id);
      this.notify.success('Student deleted successfully!');
      this.loadStudents();
    }
  }

  exportCSV() {
    const students = this.dataSource.data;
    if (students.length === 0) {
      this.notify.error('No data to export!');
      return;
    }
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Course Name', 'Course ID', 'Enrollment Date'];
    const csvData = students.map(s => [s.id, s.name, s.email, s.phone, `"${this.getCourseNames(s.courseId)}"`, `"${this.getCourseIds(s.courseId)}"`, s.enrollmentDate]);
    let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + csvData.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "students_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
