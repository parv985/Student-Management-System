namespace AcademicHub.Api.Models;

public class Mark
{
    public int Id { get; set; }

    public int StudentId { get; set; }
    public Student Student { get; set; } = default!;

    public int CourseId { get; set; }
    public Course Course { get; set; } = default!;

    public decimal MarksValue { get; set; }
    public string? Grade { get; set; }
}

