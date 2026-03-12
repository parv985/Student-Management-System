using Backend.Data;
using Backend.Models;

namespace Backend.Repositories;

public class CourseRepository : ICourseRepository
{
    private readonly DataStore _store;

    public CourseRepository(DataStore store)
    {
        _store = store;
    }

    public IEnumerable<Course> GetAll() => _store.Courses;

    public Course? GetById(int id) =>
        _store.Courses.FirstOrDefault(c => c.Id == id);

    public Course? GetByCourseId(string courseId) =>
        _store.Courses.FirstOrDefault(c => c.CourseId.Equals(courseId, StringComparison.OrdinalIgnoreCase));

    public void Add(Course course)
    {
        course.Id = _store.GetNextCourseId();
        _store.Courses.Add(course);
    }

    public void Update(Course course)
    {
        var existing = GetById(course.Id);
        if (existing == null) return;

        existing.CourseId = course.CourseId;
        existing.CourseName = course.CourseName;
        existing.Department = course.Department;
        existing.Instructor = course.Instructor;
        existing.Credits = course.Credits;
    }

    public void Delete(Course course)
    {
        _store.Courses.Remove(course);
    }
}

