using System.Text.RegularExpressions;
using AcademicHub.Api.DTOs;
using AcademicHub.Api.Models;
using AcademicHub.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AcademicHub.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StudentsController : ControllerBase
{
    private readonly IStudentService _studentService;

    public StudentsController(IStudentService studentService)
    {
        _studentService = studentService;
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IEnumerable<StudentResponseDto>>> GetAll()
    {
        var students = await _studentService.GetAllAsync();
        var result = students.Select(MapToResponseDto).ToList();
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Admin,Student")]
    public async Task<ActionResult<StudentResponseDto>> GetById(int id)
    {
        var student = await _studentService.GetByIdAsync(id);
        if (student is null) return NotFound();
        return Ok(MapToResponseDto(student));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<StudentResponseDto>> Create([FromBody] StudentCreateUpdateDto dto)
    {
        var error = ValidateStudent(dto);
        if (error is not null)
        {
            return BadRequest(new { message = error });
        }

        var student = new Student
        {
            StudentId = dto.StudentId,
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone,
            Dob = dto.Dob,
            Gender = dto.Gender,
            Address = dto.Address,
            EnrollmentDate = dto.EnrollmentDate
        };

        var created = await _studentService.CreateAsync(student);
        var response = MapToResponseDto(created);

        return CreatedAtAction(nameof(GetById), new { id = response.Id }, response);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<StudentResponseDto>> Update(int id, [FromBody] StudentCreateUpdateDto dto)
    {
        var error = ValidateStudent(dto);
        if (error is not null)
        {
            return BadRequest(new { message = error });
        }

        var updatedStudent = new Student
        {
            StudentId = dto.StudentId,
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone,
            Dob = dto.Dob,
            Gender = dto.Gender,
            Address = dto.Address,
            EnrollmentDate = dto.EnrollmentDate
        };

        var updated = await _studentService.UpdateAsync(id, updatedStudent);
        if (updated is null) return NotFound();

        return Ok(MapToResponseDto(updated));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _studentService.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    private static StudentResponseDto MapToResponseDto(Student s) => new()
    {
        Id = s.Id,
        StudentId = s.StudentId,
        Name = s.Name,
        Email = s.Email,
        Phone = s.Phone,
        Dob = s.Dob,
        Gender = s.Gender,
        Address = s.Address,
        EnrollmentDate = s.EnrollmentDate
    };

    private static string? ValidateStudent(StudentCreateUpdateDto dto)
    {
        // Phone: exactly 10 digits
        if (!Regex.IsMatch(dto.Phone ?? string.Empty, "^[0-9]{10}$"))
        {
            return "Phone number must be exactly 10 digits.";
        }

        // Email format
        if (string.IsNullOrWhiteSpace(dto.Email) || !dto.Email.Contains('@'))
        {
            return "Invalid email address.";
        }

        return null;
    }
}

