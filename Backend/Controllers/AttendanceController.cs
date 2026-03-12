using Backend.DTOs;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AttendanceController : ControllerBase
{
    private readonly IAttendanceService _attendanceService;

    public AttendanceController(IAttendanceService attendanceService)
    {
        _attendanceService = attendanceService;
    }

    // POST /api/attendance
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public ActionResult<AttendanceDto> Add([FromBody] AttendanceCreateDto dto)
    {
        try
        {
            var created = _attendanceService.Add(dto);
            return Ok(created);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // GET /api/attendance/course/{courseId}
    [HttpGet("course/{courseId:int}")]
    [Authorize]
    public ActionResult<IEnumerable<AttendanceDto>> GetByCourse(int courseId)
    {
        var list = _attendanceService.GetByCourse(courseId);
        return Ok(list);
    }
}

