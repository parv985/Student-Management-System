using Backend.Models;

namespace Backend.Repositories;

public interface IAttendanceRepository
{
    void Add(Attendance attendance);
    IEnumerable<Attendance> GetByCourseId(int courseId);
    IEnumerable<Attendance> GetByStudentId(int studentId);
}

