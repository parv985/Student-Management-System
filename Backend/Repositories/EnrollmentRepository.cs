using Backend.Data;
using Backend.Models;

namespace Backend.Repositories;

public class EnrollmentRepository : IEnrollmentRepository
{
    private readonly DataStore _store;

    public EnrollmentRepository(DataStore store)
    {
        _store = store;
    }

    public void Add(Enrollment enrollment)
    {
        enrollment.Id = _store.GetNextEnrollmentId();
        _store.Enrollments.Add(enrollment);
    }

    public IEnumerable<Enrollment> GetByStudentId(int studentId) =>
        _store.Enrollments.Where(e => e.StudentId == studentId);

    public IEnumerable<Enrollment> GetByCourseId(int courseId) =>
        _store.Enrollments.Where(e => e.CourseId == courseId);

    public bool Exists(int studentId, int courseId) =>
        _store.Enrollments.Any(e => e.StudentId == studentId && e.CourseId == courseId);
}

