using System.Security.Claims;
using Backend.DTOs;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    // GET /api/dashboard/admin
    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public ActionResult<AdminDashboardDto> GetAdminDashboard()
    {
        var dto = _dashboardService.GetAdminDashboard();
        return Ok(dto);
    }

    // GET /api/dashboard/student
    // StudentId is inferred from JWT claim "studentId"
    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public ActionResult<StudentDashboardDto> GetStudentDashboard()
    {
        var studentIdClaim = User.FindFirst("studentId")?.Value;
        if (studentIdClaim == null || !int.TryParse(studentIdClaim, out var studentId))
        {
            return BadRequest("Student id not found in token.");
        }

        var dto = _dashboardService.GetStudentDashboard(studentId);
        return Ok(dto);
    }
}

