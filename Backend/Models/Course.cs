namespace AcademicHub.Api.Models;

public class Course
{
    public int Id { get; set; }
    public string CourseId { get; set; } = default!;
    public string CourseName { get; set; } = default!;
    public string? Department { get; set; }
    public string? Instructor { get; set; }
    public int Credits { get; set; }

    public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
    public ICollection<Attendance> AttendanceRecords { get; set; } = new List<Attendance>();
    public ICollection<Mark> Marks { get; set; } = new List<Mark>();
}

