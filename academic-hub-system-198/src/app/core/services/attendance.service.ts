import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { StudentService } from './student.service';
import { CourseService } from './course.service';

export interface AttendanceRecord {
  id: string; // Used internally or from DB mapped id
  studentId: string; // STU format
  courseId: string; // CS101 format
  date: string;
  status: 'Present' | 'Absent' | 'Late';
  _dbId?: number;
}

const API_BASE_URL = 'http://localhost:5000/api';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private http = inject(HttpClient);
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);
  
  private records = signal<AttendanceRecord[]>([]);
  allRecords = computed(() => this.records());

  constructor() {
    this.fetchRecords();
  }

  fetchRecords() {
    this.http.get<any[]>(`${API_BASE_URL}/attendance`).subscribe({
      next: (data) => {
        const mapped = data.map(r => ({
          id: r.id.toString(),
          studentId: r.studentId,
          courseId: r.courseId,
          date: r.date.split('T')[0], // format from API to yyyy-MM-dd
          status: r.status,
          _dbId: r.id
        }));
        this.records.set(mapped);
      },
      error: (err) => console.error('Failed to fetch attendance', err)
    });
  }

  async markAttendance(record: Omit<AttendanceRecord, 'id'>) {
    const studentDbId = this.studentService.allStudents().find(s => s.id === record.studentId)?._dbId;
    const courseDbId = this.courseService.allCourses().find(c => c.id === record.courseId)?._dbId;
    
    if (!studentDbId || !courseDbId) {
      console.error("Could not find matching DB IDs for student or course");
      return;
    }

    const payload = {
      studentId: studentDbId,
      courseId: courseDbId,
      date: record.date,
      status: record.status
    };

    try {
      await lastValueFrom(this.http.post(`${API_BASE_URL}/attendance`, payload));
      this.fetchRecords();
    } catch (e) {
      console.error(e);
    }
  }
}
