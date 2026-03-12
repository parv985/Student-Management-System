namespace Backend.DTOs;

public class CourseCreateUpdateDto
{
    public string CourseId { get; set; } = string.Empty;
    public string CourseName { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Instructor { get; set; } = string.Empty;
    public int Credits { get; set; }
}

public class CourseDto : CourseCreateUpdateDto
{
    public int Id { get; set; }
}

