using AcademicHub.Api.Models;

namespace AcademicHub.Api.Services;

public interface IAuthService
{
    Task<(bool Success, string? Token, string? Error)> LoginAsync(string email, string password);
    Task<(bool Success, string? Token, string? Error)> RegisterAsync(string name, string email, string password, string role);
    Task<User?> GetUserByEmailAsync(string email);
}

public interface IStudentService
{
    Task<List<Student>> GetAllAsync();
    Task<Student?> GetByIdAsync(int id);
    Task<Student> CreateAsync(Student student);
    Task<Student?> UpdateAsync(int id, Student updated);
    Task<bool> DeleteAsync(int id);
}

public interface ICourseService
{
    Task<List<Course>> GetAllAsync();
    Task<Course> CreateAsync(Course course);
    Task<Course?> UpdateAsync(int id, Course updated);
    Task<bool> DeleteAsync(int id);
}

public interface IEnrollmentService
{
    Task<(bool Success, string? Error)> EnrollAsync(int studentId, int courseId);
}

public interface IAttendanceService
{
    Task MarkAttendanceAsync(int studentId, int courseId, DateTime date, string status);
}

public interface IMarkService
{
    Task AddMarkAsync(int studentId, int courseId, decimal marks, string? grade);
}

public interface IDashboardService
{
    Task<object> GetAdminDashboardAsync();
    Task<object> GetStudentDashboardAsync(int studentId);
}

