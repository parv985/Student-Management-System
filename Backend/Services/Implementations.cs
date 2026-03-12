using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using AcademicHub.Api.Data;
using AcademicHub.Api.Models;
using AcademicHub.Api.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace AcademicHub.Api.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IConfiguration _configuration;

    public AuthService(
        IUserRepository userRepository,
        IStudentRepository studentRepository,
        IConfiguration configuration)
    {
        _userRepository = userRepository;
        _studentRepository = studentRepository;
        _configuration = configuration;
    }

    public async Task<(bool Success, string? Token, string? Error)> LoginAsync(string email, string password)
    {
        var user = await _userRepository.GetByEmailAsync(email);
        if (user is null)
        {
            return (false, null, "Invalid email or password.");
        }

        if (!BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
        {
            return (false, null, "Invalid email or password.");
        }

        var token = GenerateJwtToken(user);
        return (true, token, null);
    }

    public async Task<(bool Success, string? Token, string? Error)> RegisterAsync(string name, string email, string password, string role)
    {
        var existingUser = await _userRepository.GetByEmailAsync(email);
        if (existingUser != null)
        {
            return (false, null, "User already exists.");
        }

        var student = await _studentRepository.GetByEmailAsync(email);
        if (student is null && role.Equals("Student", StringComparison.OrdinalIgnoreCase))
        {
            student = new Student
            {
                StudentId = "STU" + new Random().Next(1000, 99999).ToString("D5"),
                Name = name,
                Email = email,
                Phone = "",
                EnrollmentDate = DateTime.UtcNow
            };
            await _studentRepository.AddAsync(student);
            await _studentRepository.SaveChangesAsync();
        }
        else if (student is null && !role.Equals("Student", StringComparison.OrdinalIgnoreCase))
        {
            return (false, null, "Email not registered in students table.");
        }

        var user = new User
        {
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            Role = role
        };

        await _userRepository.AddAsync(user);
        await _userRepository.SaveChangesAsync();

        var token = GenerateJwtToken(user);
        return (true, token, null);
    }

    private string GenerateJwtToken(User user)
    {
        var jwtSection = _configuration.GetSection("Jwt");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.Role, user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: jwtSection["Issuer"],
            audience: jwtSection["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(double.Parse(jwtSection["ExpiresInMinutes"]!)),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
    
    public Task<User?> GetUserByEmailAsync(string email)
    {
        return _userRepository.GetByEmailAsync(email);
    }
}

public class StudentService : IStudentService
{
    private readonly IStudentRepository _studentRepository;

    public StudentService(IStudentRepository studentRepository)
    {
        _studentRepository = studentRepository;
    }

    public Task<List<Student>> GetAllAsync() => _studentRepository.GetAllAsync();

    public Task<Student?> GetByIdAsync(int id) => _studentRepository.GetByIdAsync(id);

    public async Task<Student> CreateAsync(Student student)
    {
        await _studentRepository.AddAsync(student);
        await _studentRepository.SaveChangesAsync();
        return student;
    }

    public async Task<Student?> UpdateAsync(int id, Student updated)
    {
        var existing = await _studentRepository.GetByIdAsync(id);
        if (existing is null) return null;

        existing.Name = updated.Name;
        existing.Email = updated.Email;
        existing.Phone = updated.Phone;
        existing.Dob = updated.Dob;
        existing.Gender = updated.Gender;
        existing.Address = updated.Address;
        existing.EnrollmentDate = updated.EnrollmentDate;

        await _studentRepository.UpdateAsync(existing);
        await _studentRepository.SaveChangesAsync();

        return existing;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var existing = await _studentRepository.GetByIdAsync(id);
        if (existing is null) return false;

        await _studentRepository.DeleteAsync(existing);
        await _studentRepository.SaveChangesAsync();
        return true;
    }
}

public class CourseService : ICourseService
{
    private readonly ICourseRepository _courseRepository;

    public CourseService(ICourseRepository courseRepository)
    {
        _courseRepository = courseRepository;
    }

    public Task<List<Course>> GetAllAsync() => _courseRepository.GetAllAsync();

    public async Task<Course> CreateAsync(Course course)
    {
        await _courseRepository.AddAsync(course);
        await _courseRepository.SaveChangesAsync();
        return course;
    }

    public async Task<Course?> UpdateAsync(int id, Course updated)
    {
        var existing = await _courseRepository.GetByIdAsync(id);
        if (existing is null) return null;

        existing.CourseName = updated.CourseName;
        existing.Department = updated.Department;
        existing.Instructor = updated.Instructor;
        existing.Credits = updated.Credits;

        await _courseRepository.UpdateAsync(existing);
        await _courseRepository.SaveChangesAsync();
        return existing;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var existing = await _courseRepository.GetByIdAsync(id);
        if (existing is null) return false;

        await _courseRepository.DeleteAsync(existing);
        await _courseRepository.SaveChangesAsync();
        return true;
    }
}

public class EnrollmentService : IEnrollmentService
{
    private readonly IEnrollmentRepository _enrollmentRepository;

    public EnrollmentService(IEnrollmentRepository enrollmentRepository)
    {
        _enrollmentRepository = enrollmentRepository;
    }

    public async Task<(bool Success, string? Error)> EnrollAsync(int studentId, int courseId)
    {
        if (await _enrollmentRepository.ExistsAsync(studentId, courseId))
        {
            return (false, "Student already enrolled in this course.");
        }

        var enrollment = new Enrollment
        {
            StudentId = studentId,
            CourseId = courseId
        };

        await _enrollmentRepository.AddAsync(enrollment);
        await _enrollmentRepository.SaveChangesAsync();

        return (true, null);
    }
}

public class AttendanceService : IAttendanceService
{
    private readonly IAttendanceRepository _attendanceRepository;

    public AttendanceService(IAttendanceRepository attendanceRepository)
    {
        _attendanceRepository = attendanceRepository;
    }

    public async Task MarkAttendanceAsync(int studentId, int courseId, DateTime date, string status)
    {
        var attendance = new Attendance
        {
            StudentId = studentId,
            CourseId = courseId,
            Date = date,
            Status = status
        };

        await _attendanceRepository.AddAsync(attendance);
        await _attendanceRepository.SaveChangesAsync();
    }
}

public class MarkService : IMarkService
{
    private readonly IMarkRepository _markRepository;

    public MarkService(IMarkRepository markRepository)
    {
        _markRepository = markRepository;
    }

    public async Task AddMarkAsync(int studentId, int courseId, decimal marks, string? grade)
    {
        var mark = new Mark
        {
            StudentId = studentId,
            CourseId = courseId,
            MarksValue = marks,
            Grade = grade
        };

        await _markRepository.AddAsync(mark);
        await _markRepository.SaveChangesAsync();
    }
}

public class DashboardService : IDashboardService
{
    private readonly ApplicationDbContext _db;

    public DashboardService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<object> GetAdminDashboardAsync()
    {
        var totalStudents = await _db.Students.CountAsync();
        var totalCourses = await _db.Courses.CountAsync();

        var attendanceOverview = await _db.Attendances
            .GroupBy(a => a.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync();

        return new
        {
            totalStudents,
            totalCourses,
            attendanceOverview
        };
    }

    public async Task<object> GetStudentDashboardAsync(int studentId)
    {
        var enrolledCoursesCount = await _db.Enrollments
            .CountAsync(e => e.StudentId == studentId);

        var totalAttendance = await _db.Attendances
            .CountAsync(a => a.StudentId == studentId);

        var presentCount = await _db.Attendances
            .CountAsync(a => a.StudentId == studentId && a.Status == "Present");

        decimal attendancePercentage = totalAttendance == 0
            ? 0
            : (decimal)presentCount / totalAttendance * 100;

        var averageMarks = await _db.Marks
            .Where(m => m.StudentId == studentId)
            .DefaultIfEmpty()
            .AverageAsync(m => m == null ? 0 : m.MarksValue);

        return new
        {
            enrolledCoursesCount,
            attendancePercentage,
            averageMarks
        };
    }
}

