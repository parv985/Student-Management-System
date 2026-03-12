namespace Backend.DTOs;

public class AttendanceCreateDto
{
    public int StudentId { get; set; }
    public int CourseId { get; set; }
    public DateTime Date { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class AttendanceDto : AttendanceCreateDto
{
    public int Id { get; set; }
}

