using AcademicHub.Api.Data;
using AcademicHub.Api.Models;
using AcademicHub.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AcademicHub.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EnrollmentsController : ControllerBase
{
    private readonly IEnrollmentService _enrollmentService;
    private readonly ApplicationDbContext _db;

    public EnrollmentsController(IEnrollmentService enrollmentService, ApplicationDbContext db)
    {
        _enrollmentService = enrollmentService;
        _db = db;
    }

    public record EnrollmentRequest(int StudentId, int CourseId);

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Enroll([FromBody] EnrollmentRequest request)
    {
        var (success, error) = await _enrollmentService.EnrollAsync(request.StudentId, request.CourseId);
        if (!success)
        {
            return BadRequest(new { message = error });
        }

        return Ok();
    }

    [HttpGet("student/{studentId:int}")]
    [Authorize(Roles = "Admin,Student")]
    public async Task<ActionResult<IEnumerable<object>>> GetByStudent(int studentId)
    {
        var enrollments = await _db.Enrollments
            .Include(e => e.Course)
            .Where(e => e.StudentId == studentId)
            .Select(e => new
            {
                e.Id,
                e.StudentId,
                e.CourseId,
                Course = new
                {
                    e.Course.Id,
                    e.Course.CourseId,
                    e.Course.CourseName,
                    e.Course.Department,
                    e.Course.Instructor,
                    e.Course.Credits
                }
            })
            .ToListAsync();

        return Ok(enrollments);
    }

    [HttpGet("course/{courseId:int}")]
    [Authorize(Roles = "Admin,Student")]
    public async Task<ActionResult<IEnumerable<object>>> GetByCourse(int courseId)
    {
        var enrollments = await _db.Enrollments
            .Include(e => e.Student)
            .Where(e => e.CourseId == courseId)
            .Select(e => new
            {
                e.Id,
                e.StudentId,
                e.CourseId,
                Student = new
                {
                    e.Student.Id,
                    e.Student.StudentId,
                    e.Student.Name,
                    e.Student.Email
                }
            })
            .ToListAsync();

        return Ok(enrollments);
    }
}

