using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Backend.DTOs;
using Backend.Models;
using Backend.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Backend.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _users;
    private readonly IStudentRepository _students;
    private readonly IConfiguration _config;

    public AuthService(IUserRepository users, IStudentRepository students, IConfiguration config)
    {
        _users = users;
        _students = students;
        _config = config;
    }

    public AuthResponseDto? Login(LoginRequestDto request)
    {
        var user = _users.GetByEmail(request.Email);
        if (user == null) return null;
        if (!PasswordHasher.VerifyPassword(request.Password, user.PasswordHash)) return null;
        return GenerateToken(user);
    }

    public AuthResponseDto? Register(RegisterRequestDto request)
    {
        var student = _students.GetByEmail(request.Email);
        if (student == null)
        {
            throw new InvalidOperationException("Email not registered. Contact administrator.");
        }

        var existingUser = _users.GetByEmail(request.Email);
        if (existingUser != null)
        {
            throw new InvalidOperationException("User already exists.");
        }

        var user = new User
        {
            Email = request.Email,
            PasswordHash = PasswordHasher.HashPassword(request.Password),
            Role = "Student",
            StudentId = student.Id,
            CreatedAt = DateTime.UtcNow
        };

        _users.Add(user);
        return GenerateToken(user);
    }

    private AuthResponseDto GenerateToken(User user)
    {
        var jwtSection = _config.GetSection("Jwt");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email),
            new(ClaimTypes.Role, user.Role)
        };

        if (user.StudentId.HasValue)
        {
            claims.Add(new Claim("studentId", user.StudentId.Value.ToString()));
        }

        var expiresMinutes = int.TryParse(jwtSection["ExpiresMinutes"], out var m) ? m : 60;

        var token = new JwtSecurityToken(
            issuer: jwtSection["Issuer"],
            audience: jwtSection["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiresMinutes),
            signingCredentials: creds
        );

        var tokenString = new JwtSecurityTokenHandler().WriteToken(token);

        return new AuthResponseDto
        {
            Token = tokenString,
            Role = user.Role,
            StudentId = user.StudentId
        };
    }
}

