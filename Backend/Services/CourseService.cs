using Backend.DTOs;
using Backend.Models;
using Backend.Repositories;

namespace Backend.Services;

public class CourseService : ICourseService
{
    private readonly ICourseRepository _courses;

    public CourseService(ICourseRepository courses)
    {
        _courses = courses;
    }

    public IEnumerable<CourseDto> GetAll() =>
        _courses.GetAll().Select(ToDto);

    public CourseDto Create(CourseCreateUpdateDto dto)
    {
        var model = new Course
        {
            CourseId = dto.CourseId,
            CourseName = dto.CourseName,
            Department = dto.Department,
            Instructor = dto.Instructor,
            Credits = dto.Credits
        };

        _courses.Add(model);
        return ToDto(model);
    }

    public CourseDto? Update(int id, CourseCreateUpdateDto dto)
    {
        var existing = _courses.GetById(id);
        if (existing == null) return null;

        existing.CourseId = dto.CourseId;
        existing.CourseName = dto.CourseName;
        existing.Department = dto.Department;
        existing.Instructor = dto.Instructor;
        existing.Credits = dto.Credits;

        _courses.Update(existing);
        return ToDto(existing);
    }

    public bool Delete(int id)
    {
        var existing = _courses.GetById(id);
        if (existing == null) return false;
        _courses.Delete(existing);
        return true;
    }

    private static CourseDto ToDto(Course c) => new()
    {
        Id = c.Id,
        CourseId = c.CourseId,
        CourseName = c.CourseName,
        Department = c.Department,
        Instructor = c.Instructor,
        Credits = c.Credits
    };
}

