namespace Backend.Models;

public class Mark
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public int CourseId { get; set; }
    public double Marks { get; set; }
    public string Grade { get; set; } = string.Empty;
}

