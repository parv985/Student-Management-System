import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { StudentService } from './student.service';
import { CourseService } from './course.service';

export interface MarkRecord {
  id: string;
  studentId: string;
  courseId: string;
  marks: number;
  grade: string;
  _dbId?: number;
}

const API_BASE_URL = 'http://localhost:5000/api';

@Injectable({
  providedIn: 'root'
})
export class MarkService {
  private http = inject(HttpClient);
  private studentService = inject(StudentService);
  private courseService = inject(CourseService);

  private marks = signal<MarkRecord[]>([]);
  allMarks = computed(() => this.marks());

  constructor() {
    this.fetchMarks();
  }

  fetchMarks() {
    this.http.get<any[]>(`${API_BASE_URL}/marks`).subscribe({
      next: (data) => {
        const mapped = data.map(m => ({
          id: m.id.toString(),
          studentId: m.studentId,
          courseId: m.courseId,
          marks: m.marksValue,
          grade: m.grade,
          _dbId: m.id
        }));
        this.marks.set(mapped);
      },
      error: (err) => console.error('Failed to fetch marks', err)
    });
  }

  async addMark(record: Omit<MarkRecord, 'id' | 'grade'>) {
    const studentDbId = this.studentService.allStudents().find(s => s.id === record.studentId)?._dbId;
    const courseDbId = this.courseService.allCourses().find(c => c.id === record.courseId)?._dbId;
    
    if (!studentDbId || !courseDbId) {
      console.error("Could not find matching DB IDs for student or course");
      return;
    }

    const grade = this.calculateGrade(record.marks);
    const payload = {
      studentId: studentDbId,
      courseId: courseDbId,
      marks: record.marks,
      grade: grade
    };

    try {
      await lastValueFrom(this.http.post(`${API_BASE_URL}/marks`, payload));
      this.fetchMarks();
    } catch (e) {
      console.error(e);
    }
  }

  private calculateGrade(marks: number): string {
    if (marks >= 90) return 'A';
    if (marks >= 80) return 'B';
    if (marks >= 70) return 'C';
    if (marks >= 60) return 'D';
    return 'F';
  }
}
