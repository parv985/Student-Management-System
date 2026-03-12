using Backend.Data;
using Backend.Models;

namespace Backend.Repositories;

public class AttendanceRepository : IAttendanceRepository
{
    private readonly DataStore _store;

    public AttendanceRepository(DataStore store)
    {
        _store = store;
    }

    public void Add(Attendance attendance)
    {
        attendance.Id = _store.GetNextAttendanceId();
        _store.Attendances.Add(attendance);
    }

    public IEnumerable<Attendance> GetByCourseId(int courseId) =>
        _store.Attendances.Where(a => a.CourseId == courseId);

    public IEnumerable<Attendance> GetByStudentId(int studentId) =>
        _store.Attendances.Where(a => a.StudentId == studentId);
}

