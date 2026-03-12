using Backend.Models;

namespace Backend.Data;

public class DataStore
{
    public List<User> Users { get; } = new();
    public List<Student> Students { get; } = new();
    public List<Course> Courses { get; } = new();
    public List<Enrollment> Enrollments { get; } = new();
    public List<Attendance> Attendances { get; } = new();
    public List<Mark> Marks { get; } = new();

    private int _userId = 1;
    private int _studentId = 1;
    private int _courseId = 1;
    private int _enrollmentId = 1;
    private int _attendanceId = 1;
    private int _markId = 1;

    public DataStore()
    {
        Seed();
    }

    private void Seed()
    {
        // Seed some students
        var student1 = new Student
        {
            Id = _studentId++,
            StudentId = "STU001",
            Name = "John Doe",
            Email = "john@example.com",
            Phone = "1234567890",
            Dob = new DateTime(2002, 1, 1),
            Gender = "Male",
            Address = "123 Main St",
            EnrollmentDate = DateTime.UtcNow.AddYears(-1)
        };

        var student2 = new Student
        {
            Id = _studentId++,
            StudentId = "STU002",
            Name = "Jane Smith",
            Email = "jane@example.com",
            Phone = "0987654321",
            Dob = new DateTime(2001, 5, 10),
            Gender = "Female",
            Address = "456 Oak Ave",
            EnrollmentDate = DateTime.UtcNow.AddYears(-2)
        };

        Students.Add(student1);
        Students.Add(student2);

        // Seed some courses
        var course1 = new Course
        {
            Id = _courseId++,
            CourseId = "CS101",
            CourseName = "Introduction to Computer Science",
            Department = "Computer Science",
            Instructor = "Dr. Brown",
            Credits = 4
        };

        var course2 = new Course
        {
            Id = _courseId++,
            CourseId = "MATH201",
            CourseName = "Calculus II",
            Department = "Mathematics",
            Instructor = "Dr. Green",
            Credits = 3
        };

        Courses.Add(course1);
        Courses.Add(course2);

        // Seed enrollments
        Enrollments.Add(new Enrollment
        {
            Id = _enrollmentId++,
            StudentId = student1.Id,
            CourseId = course1.Id
        });

        Enrollments.Add(new Enrollment
        {
            Id = _enrollmentId++,
            StudentId = student1.Id,
            CourseId = course2.Id
        });

        Enrollments.Add(new Enrollment
        {
            Id = _enrollmentId++,
            StudentId = student2.Id,
            CourseId = course1.Id
        });

        // Seed admin user
        Users.Add(new User
        {
            Id = _userId++,
            Email = "admin@example.com",
            PasswordHash = Services.PasswordHasher.HashPassword("Admin@123"),
            Role = "Admin",
            StudentId = null,
            CreatedAt = DateTime.UtcNow
        });

        // Seed student users mapped to students
        Users.Add(new User
        {
            Id = _userId++,
            Email = student1.Email,
            PasswordHash = Services.PasswordHasher.HashPassword("Student@123"),
            Role = "Student",
            StudentId = student1.Id,
            CreatedAt = DateTime.UtcNow
        });

        Users.Add(new User
        {
            Id = _userId++,
            Email = student2.Email,
            PasswordHash = Services.PasswordHasher.HashPassword("Student@123"),
            Role = "Student",
            StudentId = student2.Id,
            CreatedAt = DateTime.UtcNow
        });
    }

    public int GetNextUserId() => _userId++;
    public int GetNextStudentId() => _studentId++;
    public int GetNextCourseId() => _courseId++;
    public int GetNextEnrollmentId() => _enrollmentId++;
    public int GetNextAttendanceId() => _attendanceId++;
    public int GetNextMarkId() => _markId++;
}

