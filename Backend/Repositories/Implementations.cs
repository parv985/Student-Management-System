using AcademicHub.Api.Data;
using AcademicHub.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AcademicHub.Api.Repositories;

public class UserRepository : IUserRepository
{
    private readonly ApplicationDbContext _db;

    public UserRepository(ApplicationDbContext db)
    {
        _db = db;
    }

    public Task<User?> GetByEmailAsync(string email) =>
        _db.Users.SingleOrDefaultAsync(u => u.Email == email);

    public async Task AddAsync(User user)
    {
        await _db.Users.AddAsync(user);
    }

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}

public class StudentRepository : IStudentRepository
{
    private readonly ApplicationDbContext _db;

    public StudentRepository(ApplicationDbContext db)
    {
        _db = db;
    }

    public Task<List<Student>> GetAllAsync() => _db.Students.ToListAsync();

    public Task<Student?> GetByIdAsync(int id) =>
        _db.Students.FindAsync(id).AsTask();

    public Task<Student?> GetByEmailAsync(string email) =>
        _db.Students.SingleOrDefaultAsync(s => s.Email == email);

    public async Task AddAsync(Student student)
    {
        await _db.Students.AddAsync(student);
    }

    public Task UpdateAsync(Student student)
    {
        _db.Students.Update(student);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Student student)
    {
        _db.Students.Remove(student);
        return Task.CompletedTask;
    }

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}

public class CourseRepository : ICourseRepository
{
    private readonly ApplicationDbContext _db;

    public CourseRepository(ApplicationDbContext db)
    {
        _db = db;
    }

    public Task<List<Course>> GetAllAsync() => _db.Courses.ToListAsync();

    public Task<Course?> GetByIdAsync(int id) =>
        _db.Courses.FindAsync(id).AsTask();

    public Task<Course?> GetByCourseIdAsync(string courseId) =>
        _db.Courses.SingleOrDefaultAsync(c => c.CourseId == courseId);

    public async Task AddAsync(Course course)
    {
        await _db.Courses.AddAsync(course);
    }

    public Task UpdateAsync(Course course)
    {
        _db.Courses.Update(course);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Course course)
    {
        _db.Courses.Remove(course);
        return Task.CompletedTask;
    }

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}

public class EnrollmentRepository : IEnrollmentRepository
{
    private readonly ApplicationDbContext _db;

    public EnrollmentRepository(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task AddAsync(Enrollment enrollment)
    {
        await _db.Enrollments.AddAsync(enrollment);
    }

    public Task<bool> ExistsAsync(int studentId, int courseId) =>
        _db.Enrollments.AnyAsync(e => e.StudentId == studentId && e.CourseId == courseId);

    public Task<List<Enrollment>> GetByStudentIdAsync(int studentId) =>
        _db.Enrollments
            .Include(e => e.Course)
            .Where(e => e.StudentId == studentId)
            .ToListAsync();

    public Task<List<Enrollment>> GetByCourseIdAsync(int courseId) =>
        _db.Enrollments
            .Include(e => e.Student)
            .Where(e => e.CourseId == courseId)
            .ToListAsync();

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}

public class AttendanceRepository : IAttendanceRepository
{
    private readonly ApplicationDbContext _db;

    public AttendanceRepository(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task AddAsync(Attendance attendance)
    {
        await _db.Attendances.AddAsync(attendance);
    }

    public Task<List<Attendance>> GetByCourseIdAsync(int courseId) =>
        _db.Attendances
            .Include(a => a.Student)
            .Where(a => a.CourseId == courseId)
            .ToListAsync();

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}

public class MarkRepository : IMarkRepository
{
    private readonly ApplicationDbContext _db;

    public MarkRepository(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task AddAsync(Mark mark)
    {
        await _db.Marks.AddAsync(mark);
    }

    public Task<List<Mark>> GetByStudentIdAsync(int studentId) =>
        _db.Marks
            .Include(m => m.Course)
            .Where(m => m.StudentId == studentId)
            .ToListAsync();

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}

