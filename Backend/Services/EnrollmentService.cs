using Backend.DTOs;
using Backend.Models;
using Backend.Repositories;

namespace Backend.Services;

public class EnrollmentService : IEnrollmentService
{
    private readonly IEnrollmentRepository _enrollments;
    private readonly IStudentRepository _students;
    private readonly ICourseRepository _courses;

    public EnrollmentService(
        IEnrollmentRepository enrollments,
        IStudentRepository students,
        ICourseRepository courses)
    {
        _enrollments = enrollments;
        _students = students;
        _courses = courses;
    }

    public EnrollmentDto Enroll(EnrollmentCreateDto dto)
    {
        var student = _students.GetById(dto.StudentId)
                      ?? throw new InvalidOperationException("Student not found.");
        var course = _courses.GetById(dto.CourseId)
                     ?? throw new InvalidOperationException("Course not found.");

        if (_enrollments.Exists(dto.StudentId, dto.CourseId))
            throw new InvalidOperationException("Student already enrolled in this course.");

        var model = new Enrollment
        {
            StudentId = student.Id,
            CourseId = course.Id
        };

        _enrollments.Add(model);

        return new EnrollmentDto
        {
            Id = model.Id,
            StudentId = model.StudentId,
            CourseId = model.CourseId
        };
    }

    public IEnumerable<EnrollmentDto> GetByStudent(int studentId) =>
        _enrollments.GetByStudentId(studentId)
            .Select(e => new EnrollmentDto
            {
                Id = e.Id,
                StudentId = e.StudentId,
                CourseId = e.CourseId
            });

    public IEnumerable<Student> GetStudentsByCourse(int courseId)
    {
        var studentIds = _enrollments.GetByCourseId(courseId)
            .Select(e => e.StudentId)
            .Distinct()
            .ToList();

        return _students.GetAll()
            .Where(s => studentIds.Contains(s.Id));
    }
}

