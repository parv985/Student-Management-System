using Backend.DTOs;
using Backend.Models;
using Backend.Repositories;

namespace Backend.Services;

public class MarkService : IMarkService
{
    private readonly IMarkRepository _marks;
    private readonly IStudentRepository _students;
    private readonly ICourseRepository _courses;

    public MarkService(
        IMarkRepository marks,
        IStudentRepository students,
        ICourseRepository courses)
    {
        _marks = marks;
        _students = students;
        _courses = courses;
    }

    public MarkDto Add(MarkCreateDto dto)
    {
        var student = _students.GetById(dto.StudentId)
                      ?? throw new InvalidOperationException("Student not found.");
        var course = _courses.GetById(dto.CourseId)
                     ?? throw new InvalidOperationException("Course not found.");

        var model = new Mark
        {
            StudentId = student.Id,
            CourseId = course.Id,
            Marks = dto.Marks,
            Grade = dto.Grade
        };

        _marks.Add(model);

        return new MarkDto
        {
            Id = model.Id,
            StudentId = model.StudentId,
            CourseId = model.CourseId,
            Marks = model.Marks,
            Grade = model.Grade
        };
    }

    public IEnumerable<MarkDto> GetByStudent(int studentId) =>
        _marks.GetByStudentId(studentId)
            .Select(m => new MarkDto
            {
                Id = m.Id,
                StudentId = m.StudentId,
                CourseId = m.CourseId,
                Marks = m.Marks,
                Grade = m.Grade
            });
}

