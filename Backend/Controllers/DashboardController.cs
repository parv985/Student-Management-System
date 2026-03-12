using AcademicHub.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AcademicHub.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAdminDashboard()
    {
        var result = await _dashboardService.GetAdminDashboardAsync();
        return Ok(result);
    }

    [HttpGet("student/{studentId:int}")]
    [Authorize(Roles = "Admin,Student")]
    public async Task<IActionResult> GetStudentDashboard(int studentId)
    {
        var result = await _dashboardService.GetStudentDashboardAsync(studentId);
        return Ok(result);
    }
}

