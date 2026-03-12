using AcademicHub.Api.Models;

namespace AcademicHub.Api.Repositories;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task AddAsync(User user);
    Task SaveChangesAsync();
}

public interface IStudentRepository
{
    Task<List<Student>> GetAllAsync();
    Task<Student?> GetByIdAsync(int id);
    Task<Student?> GetByEmailAsync(string email);
    Task AddAsync(Student student);
    Task UpdateAsync(Student student);
    Task DeleteAsync(Student student);
    Task SaveChangesAsync();
}

public interface ICourseRepository
{
    Task<List<Course>> GetAllAsync();
    Task<Course?> GetByIdAsync(int id);
    Task<Course?> GetByCourseIdAsync(string courseId);
    Task AddAsync(Course course);
    Task UpdateAsync(Course course);
    Task DeleteAsync(Course course);
    Task SaveChangesAsync();
}

public interface IEnrollmentRepository
{
    Task AddAsync(Enrollment enrollment);
    Task<bool> ExistsAsync(int studentId, int courseId);
    Task<List<Enrollment>> GetByStudentIdAsync(int studentId);
    Task<List<Enrollment>> GetByCourseIdAsync(int courseId);
    Task SaveChangesAsync();
}

public interface IAttendanceRepository
{
    Task AddAsync(Attendance attendance);
    Task<List<Attendance>> GetByCourseIdAsync(int courseId);
    Task SaveChangesAsync();
}

public interface IMarkRepository
{
    Task AddAsync(Mark mark);
    Task<List<Mark>> GetByStudentIdAsync(int studentId);
    Task SaveChangesAsync();
}

