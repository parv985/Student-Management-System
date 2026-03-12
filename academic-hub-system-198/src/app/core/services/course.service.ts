import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

export interface Course {
  id: string; // Used as courseId (e.g. 'CS101') in frontend
  name: string;
  department: string;
  credits: number;
  instructor: string;
  _dbId?: number; // Store the DB id for updates/deletes
}

const API_BASE_URL = 'http://localhost:5000/api';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private http = inject(HttpClient);
  private courses = signal<Course[]>([]);
  
  allCourses = computed(() => this.courses());

  constructor() {
    this.fetchCourses();
  }

  fetchCourses() {
    this.http.get<any[]>(`${API_BASE_URL}/courses`).subscribe({
      next: (data) => {
        const mapped = data.map(c => ({
          id: c.courseId,
          name: c.courseName,
          department: c.department,
          credits: c.credits,
          instructor: c.instructor,
          _dbId: c.id
        }));
        this.courses.set(mapped);
      },
      error: (err) => console.error('Failed to fetch courses', err)
    });
  }

  async addCourse(course: Course) {
    const payload = {
      courseId: course.id,
      courseName: course.name,
      department: course.department,
      credits: course.credits,
      instructor: course.instructor
    };
    try {
      await lastValueFrom(this.http.post(`${API_BASE_URL}/courses`, payload));
      this.fetchCourses();
    } catch (e) {
      console.error(e);
    }
  }

  async updateCourse(id: string, updated: Partial<Course>) {
    const existing = this.courses().find(c => c.id === id);
    if (!existing || !existing._dbId) return;

    const payload = {
      courseId: updated.id || existing.id,
      courseName: updated.name || existing.name,
      department: updated.department || existing.department,
      credits: updated.credits ?? existing.credits,
      instructor: updated.instructor || existing.instructor
    };

    try {
      await lastValueFrom(this.http.put(`${API_BASE_URL}/courses/${existing._dbId}`, payload));
      this.fetchCourses();
    } catch (e) {
      console.error(e);
    }
  }

  async deleteCourse(id: string) {
    const existing = this.courses().find(c => c.id === id);
    if (!existing || !existing._dbId) return;

    try {
      await lastValueFrom(this.http.delete(`${API_BASE_URL}/courses/${existing._dbId}`));
      this.fetchCourses();
    } catch (e) {
      console.error(e);
    }
  }
}
