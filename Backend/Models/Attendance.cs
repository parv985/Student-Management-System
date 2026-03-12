namespace AcademicHub.Api.Models;

public class Attendance
{
    public int Id { get; set; }

    public int StudentId { get; set; }
    public Student Student { get; set; } = default!;

    public int CourseId { get; set; }
    public Course Course { get; set; } = default!;

    public DateTime Date { get; set; }
    public string Status { get; set; } = default!; // Present, Absent, Late
}

