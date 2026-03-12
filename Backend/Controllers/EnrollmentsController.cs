using Backend.DTOs;
using Backend.Models;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EnrollmentsController : ControllerBase
{
    private readonly IEnrollmentService _enrollmentService;

    public EnrollmentsController(IEnrollmentService enrollmentService)
    {
        _enrollmentService = enrollmentService;
    }

    // POST /api/enrollments
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public ActionResult<EnrollmentDto> Enroll([FromBody] EnrollmentCreateDto dto)
    {
        try
        {
            var created = _enrollmentService.Enroll(dto);
            return Ok(created);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // GET /api/enrollments/student/{studentId}
    [HttpGet("student/{studentId:int}")]
    [Authorize]
    public ActionResult<IEnumerable<EnrollmentDto>> GetByStudent(int studentId)
    {
        var list = _enrollmentService.GetByStudent(studentId);
        return Ok(list);
    }

    // GET /api/enrollments/course/{courseId}
    // For attendance: returns only students enrolled in a course
    [HttpGet("course/{courseId:int}")]
    [Authorize(Roles = "Admin")]
    public ActionResult<IEnumerable<Student>> GetStudentsByCourse(int courseId)
    {
        var students = _enrollmentService.GetStudentsByCourse(courseId);
        return Ok(students);
    }
}

