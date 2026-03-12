namespace Backend.Models;

public class User
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Student";
    public int? StudentId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

