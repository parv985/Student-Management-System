namespace AcademicHub.Api.DTOs;

public class StudentCreateUpdateDto
{
    public string StudentId { get; set; } = default!;
    public string Name { get; set; } = default!;
    public string Email { get; set; } = default!;
    public string Phone { get; set; } = default!;
    public DateTime? Dob { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public DateTime EnrollmentDate { get; set; }
}

public class StudentResponseDto
{
    public int Id { get; set; }
    public string StudentId { get; set; } = default!;
    public string Name { get; set; } = default!;
    public string Email { get; set; } = default!;
    public string Phone { get; set; } = default!;
    public DateTime? Dob { get; set; }
    public string? Gender { get; set; }
    public string? Address { get; set; }
    public DateTime EnrollmentDate { get; set; }
}

