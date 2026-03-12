using Backend.Models;

namespace Backend.Repositories;

public interface IEnrollmentRepository
{
    void Add(Enrollment enrollment);
    IEnumerable<Enrollment> GetByStudentId(int studentId);
    IEnumerable<Enrollment> GetByCourseId(int courseId);
    bool Exists(int studentId, int courseId);
}

