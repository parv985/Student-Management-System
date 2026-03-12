namespace Backend.DTOs;

public class MarkCreateDto
{
    public int StudentId { get; set; }
    public int CourseId { get; set; }
    public double Marks { get; set; }
    public string Grade { get; set; } = string.Empty;
}

public class MarkDto : MarkCreateDto
{
    public int Id { get; set; }
}

