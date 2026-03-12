using AcademicHub.Api.DTOs;
using AcademicHub.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace AcademicHub.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
    {
        var (success, token, error) = await _authService.LoginAsync(dto.Email, dto.Password);
        if (!success || token is null)
        {
            return Unauthorized(new { message = error ?? "Invalid credentials." });
        }

        return Ok(new AuthResponseDto
        {
            Token = token,
            Role = dto.Role ?? "Student"
        });
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto dto)
    {
        var (success, token, error) = await _authService.RegisterAsync(dto.Name ?? "Student", dto.Email, dto.Password, dto.Role);
        if (!success || token is null)
        {
            return BadRequest(new { message = error });
        }

        return Ok(new AuthResponseDto
        {
            Token = token,
            Role = dto.Role
        });
    }

    [HttpGet("me")]
    [Microsoft.AspNetCore.Authorization.Authorize]
    public async Task<IActionResult> GetCurrentUser()
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (email == null) return Unauthorized();

        var user = await _authService.GetUserByEmailAsync(email);
        if (user == null) return NotFound();

        return Ok(new
        {
            id = user.Id,
            email = user.Email,
            role = user.Role,
            name = user.Role == "Admin" ? "System Admin" : email // you can fetch student name here if desired
        });
    }
}

