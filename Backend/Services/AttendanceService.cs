using Backend.DTOs;
using Backend.Models;
using Backend.Repositories;

namespace Backend.Services;

public class AttendanceService : IAttendanceService
{
    private readonly IAttendanceRepository _attendance;
    private readonly ICourseRepository _courses;
    private readonly IStudentRepository _students;

    public AttendanceService(
        IAttendanceRepository attendance,
        ICourseRepository courses,
        IStudentRepository students)
    {
        _attendance = attendance;
        _courses = courses;
        _students = students;
    }

    public AttendanceDto Add(AttendanceCreateDto dto)
    {
        var student = _students.GetById(dto.StudentId)
                      ?? throw new InvalidOperationException("Student not found.");
        var course = _courses.GetById(dto.CourseId)
                     ?? throw new InvalidOperationException("Course not found.");

        var model = new Attendance
        {
            StudentId = student.Id,
            CourseId = course.Id,
            Date = dto.Date,
            Status = dto.Status
        };

        _attendance.Add(model);

        return new AttendanceDto
        {
            Id = model.Id,
            StudentId = model.StudentId,
            CourseId = model.CourseId,
            Date = model.Date,
            Status = model.Status
        };
    }

    public IEnumerable<AttendanceDto> GetByCourse(int courseId) =>
        _attendance.GetByCourseId(courseId)
            .Select(a => new AttendanceDto
            {
                Id = a.Id,
                StudentId = a.StudentId,
                CourseId = a.CourseId,
                Date = a.Date,
                Status = a.Status
            });
}

