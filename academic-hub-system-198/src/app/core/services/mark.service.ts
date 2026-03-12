import { Injectable, signal, computed } from '@angular/core';

export interface MarkRecord {
  id: string;
  studentId: string;
  courseId: string;
  marks: number;
  grade: string;
}

@Injectable({
  providedIn: 'root'
})
export class MarkService {
  private marks = signal<MarkRecord[]>(JSON.parse(localStorage.getItem('markRecords') || '[]'));
  
  allMarks = computed(() => this.marks());

  constructor() {}

  addMark(record: Omit<MarkRecord, 'id' | 'grade'>) {
    const grade = this.calculateGrade(record.marks);
    const newRecord: MarkRecord = {
      ...record,
      id: Math.random().toString(36).substr(2, 9),
      grade
    };
    
    this.marks.update(all => {
      const existingIdx = all.findIndex(r => r.studentId === record.studentId && r.courseId === record.courseId);
      if (existingIdx !== -1) {
        all[existingIdx] = { ...all[existingIdx], marks: record.marks, grade };
        return [...all];
      }
      return [...all, newRecord];
    });
    this.save();
  }

  private calculateGrade(marks: number): string {
    if (marks >= 90) return 'A';
    if (marks >= 80) return 'B';
    if (marks >= 70) return 'C';
    if (marks >= 60) return 'D';
    return 'F';
  }

  private save() {
    localStorage.setItem('markRecords', JSON.stringify(this.marks()));
  }
}
