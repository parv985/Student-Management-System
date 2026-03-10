import { Injectable, signal, computed } from '@angular/core';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  status: 'Present' | 'Absent' | 'Late';
}

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private records = signal<AttendanceRecord[]>(JSON.parse(localStorage.getItem('attendanceRecords') || '[]'));
  
  allRecords = computed(() => this.records());

  markAttendance(record: Omit<AttendanceRecord, 'id'>) {
    const newRecord: AttendanceRecord = {
      ...record,
      id: Math.random().toString(36).substr(2, 9)
    };
    // Update or add
    this.records.update(all => {
      const existingIdx = all.findIndex(r => r.studentId === record.studentId && r.courseId === record.courseId && r.date === record.date);
      if (existingIdx !== -1) {
        all[existingIdx] = { ...all[existingIdx], status: record.status };
        return [...all];
      }
      return [...all, newRecord];
    });
    this.save();
  }

  private save() {
    localStorage.setItem('attendanceRecords', JSON.stringify(this.records()));
  }
}
