namespace Backend.DTOs;

public class StudentCreateUpdateDto
{
    public string StudentId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public DateTime Dob { get; set; }
    public string Gender { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public DateTime EnrollmentDate { get; set; }
}

public class StudentDto : StudentCreateUpdateDto
{
    public int Id { get; set; }
}

