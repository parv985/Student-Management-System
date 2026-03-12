using AcademicHub.Api.Data;
using AcademicHub.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AcademicHub.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MarksController : ControllerBase
{
    private readonly IMarkService _markService;
    private readonly ApplicationDbContext _db;

    public MarksController(IMarkService markService, ApplicationDbContext db)
    {
        _markService = markService;
        _db = db;
    }

    public record MarkRequest(int StudentId, int CourseId, decimal Marks, string? Grade);

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> AddMark([FromBody] MarkRequest request)
    {
        await _markService.AddMarkAsync(request.StudentId, request.CourseId, request.Marks, request.Grade);
        return Ok();
    }

    [HttpGet]
    [Authorize(Roles = "Admin,Student")]
    public async Task<ActionResult<IEnumerable<object>>> GetAll()
    {
        var marks = await _db.Marks
            .Include(m => m.Student)
            .Include(m => m.Course)
            .Select(m => new
            {
                m.Id,
                StudentId = m.Student.StudentId,
                CourseId = m.Course.CourseId,
                m.MarksValue,
                m.Grade
            })
            .ToListAsync();
        return Ok(marks);
    }

    [HttpGet("student/{studentId:int}")]
    [Authorize(Roles = "Admin,Student")]
    public async Task<ActionResult<IEnumerable<object>>> GetByStudent(int studentId)
    {
        var marks = await _db.Marks
            .Include(m => m.Course)
            .Where(m => m.StudentId == studentId)
            .Select(m => new
            {
                m.Id,
                m.StudentId,
                m.CourseId,
                m.MarksValue,
                m.Grade,
                Course = new
                {
                    m.Course.Id,
                    m.Course.CourseId,
                    m.Course.CourseName,
                    m.Course.Department,
                    m.Course.Instructor
                }
            })
            .ToListAsync();

        return Ok(marks);
    }
}

