using AcademicHub.Api.Data;
using AcademicHub.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AcademicHub.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AttendanceController : ControllerBase
{
    private readonly IAttendanceService _attendanceService;
    private readonly ApplicationDbContext _db;

    public AttendanceController(IAttendanceService attendanceService, ApplicationDbContext db)
    {
        _attendanceService = attendanceService;
        _db = db;
    }

    public record AttendanceRequest(int StudentId, int CourseId, DateTime Date, string Status);

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> MarkAttendance([FromBody] AttendanceRequest request)
    {
        await _attendanceService.MarkAttendanceAsync(request.StudentId, request.CourseId, request.Date, request.Status);
        return Ok();
    }

    [HttpGet]
    [Authorize(Roles = "Admin,Student")]
    public async Task<ActionResult<IEnumerable<object>>> GetAll()
    {
        var records = await _db.Attendances
            .Include(a => a.Student)
            .Include(a => a.Course)
            .Select(a => new
            {
                a.Id,
                StudentId = a.Student.StudentId,
                CourseId = a.Course.CourseId,
                a.Date,
                a.Status
            })
            .ToListAsync();
        return Ok(records);
    }

    [HttpGet("course/{courseId:int}")]
    [Authorize(Roles = "Admin,Student")]
    public async Task<ActionResult<IEnumerable<object>>> GetByCourse(int courseId)
    {
        var records = await _db.Attendances
            .Include(a => a.Student)
            .Where(a => a.CourseId == courseId)
            .Select(a => new
            {
                a.Id,
                a.StudentId,
                a.CourseId,
                a.Date,
                a.Status,
                Student = new
                {
                    a.Student.Id,
                    a.Student.StudentId,
                    a.Student.Name,
                    a.Student.Email
                }
            })
            .ToListAsync();

        return Ok(records);
    }
}

