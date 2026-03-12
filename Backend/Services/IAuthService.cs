using Backend.DTOs;

namespace Backend.Services;

public interface IAuthService
{
    AuthResponseDto? Login(LoginRequestDto request);
    AuthResponseDto? Register(RegisterRequestDto request);
}

