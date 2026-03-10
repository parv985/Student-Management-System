import { Injectable, signal, computed } from '@angular/core';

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
}

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private students = signal<Student[]>(JSON.parse(localStorage.getItem('studentRecords') || '[]'));
  
  allStudents = computed(() => this.students());

  constructor() {}

  addStudent(student: Omit<Student, 'id'>) {
    const newStudent: Student = {
      ...student,
      id: `STU${Math.floor(Math.random() * 9000) + 1000}`
    };
    this.students.update(all => [...all, newStudent]);
    this.saveStudents();
  }

  updateStudent(id: string, updated: Partial<Student>) {
    this.students.update(all => all.map(s => s.id === id ? { ...s, ...updated } : s));
    this.saveStudents();
  }

  deleteStudent(id: string) {
    this.students.update(all => all.filter(s => s.id !== id));
    this.saveStudents();
  }

  private saveStudents() {
    localStorage.setItem('studentRecords', JSON.stringify(this.students()));
  }
}
