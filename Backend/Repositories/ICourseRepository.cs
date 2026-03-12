using Backend.Models;

namespace Backend.Repositories;

public interface ICourseRepository
{
    IEnumerable<Course> GetAll();
    Course? GetById(int id);
    Course? GetByCourseId(string courseId);
    void Add(Course course);
    void Update(Course course);
    void Delete(Course course);
}

