import { Injectable, signal, computed } from '@angular/core';

export interface Course {
  id: string;
  name: string;
  department: string;
  credits: number;
  instructor: string;
}

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private courses = signal<Course[]>(JSON.parse(localStorage.getItem('courseRecords') || '[]'));
  
  allCourses = computed(() => this.courses());

  constructor() {
    if (this.courses().length === 0) {
      const initial = [
        { id: 'CS101', name: 'Intro to Programming', department: 'Computer Science', credits: 3, instructor: 'Dr. Smith' },
        { id: 'MA201', name: 'Calculus II', department: 'Mathematics', credits: 4, instructor: 'Prof. Johnson' }
      ];
      this.courses.set(initial);
      this.saveCourses();
    }
  }

  addCourse(course: Course) {
    this.courses.update(all => [...all, course]);
    this.saveCourses();
  }

  updateCourse(id: string, updated: Partial<Course>) {
    this.courses.update(all => all.map(c => c.id === id ? { ...c, ...updated } : c));
    this.saveCourses();
  }

  deleteCourse(id: string) {
    this.courses.update(all => all.filter(c => c.id !== id));
    this.saveCourses();
  }

  private saveCourses() {
    localStorage.setItem('courseRecords', JSON.stringify(this.courses()));
  }
}
