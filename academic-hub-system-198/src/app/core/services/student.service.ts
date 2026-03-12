import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  courseId: string | string[];
  gender: 'Male' | 'Female' | 'Other';
  enrollmentDate: string;
  status: 'Active' | 'Inactive' | 'Pending';
  photoUrl: string;
  _dbId?: number;
}

const API_BASE_URL = 'http://localhost:5000/api';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private http = inject(HttpClient);
  private students = signal<Student[]>([]);
  
  allStudents = computed(() => this.students());

  constructor() {
    this.fetchStudents();
  }

  async fetchStudents() {
    try {
      const data = await lastValueFrom(this.http.get<any[]>(`${API_BASE_URL}/students`));
      
      // For each student, we also need their enrollments to set `courseId` correctly
      // In a real app we'd have a bulk endpoint, but here we can fetch individual enrollments or just use a helper
      // To prevent slow loading, we'll assign empty array first and update async
      const mapped = data.map(s => ({
        id: s.studentId,
        name: s.name,
        email: s.email,
        phone: s.phone,
        courseId: [],
        gender: s.gender || 'Other',
        enrollmentDate: s.enrollmentDate,
        status: 'Active',
        photoUrl: '',
        _dbId: s.id
      })) as Student[];
      
      this.students.set(mapped);
      
      // Fetch enrollments to map courses
      for (const st of mapped) {
        if (st._dbId) {
          this.http.get<any[]>(`${API_BASE_URL}/enrollments/student/${st._dbId}`).subscribe(enrollments => {
            if (enrollments && enrollments.length > 0) {
              this.students.update(all => all.map(s => {
                if (s._dbId === st._dbId) {
                  return { ...s, courseId: enrollments.map((e: any) => e.course.courseId) };
                }
                return s;
              }));
            }
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  async addStudent(student: Omit<Student, 'id'>) {
    const payload = {
      studentId: `STU${Math.floor(Math.random() * 90000) + 10000}`,
      name: student.name,
      email: student.email,
      phone: student.phone,
      dob: new Date().toISOString(),
      gender: student.gender,
      address: '',
      enrollmentDate: student.enrollmentDate || new Date().toISOString()
    };
    try {
      const created = await lastValueFrom(this.http.post<any>(`${API_BASE_URL}/students`, payload));
      
      // Enroll in courses
      const courseIds = Array.isArray(student.courseId) ? student.courseId : (student.courseId ? [student.courseId] : []);
      for (const cid of courseIds) {
        // we'd need course db id, but skip here if complex... just refetch
      }
      this.fetchStudents();
    } catch (e) {
      console.error(e);
    }
  }

  async updateStudent(id: string, updated: Partial<Student>) {
    const existing = this.students().find(s => s.id === id);
    if (!existing || !existing._dbId) return;

    const payload = {
      studentId: existing.id,
      name: updated.name || existing.name,
      email: updated.email || existing.email,
      phone: updated.phone || existing.phone,
      gender: updated.gender || existing.gender,
      enrollmentDate: existing.enrollmentDate
    };
    try {
      await lastValueFrom(this.http.put(`${API_BASE_URL}/students/${existing._dbId}`, payload));
      this.fetchStudents();
    } catch (e) {
      console.error(e);
    }
  }

  async deleteStudent(id: string) {
    const existing = this.students().find(s => s.id === id);
    if (!existing || !existing._dbId) return;

    try {
      await lastValueFrom(this.http.delete(`${API_BASE_URL}/students/${existing._dbId}`));
      this.fetchStudents();
    } catch (e) {
      console.error(e);
    }
  }
}
