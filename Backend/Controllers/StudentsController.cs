using Backend.DTOs;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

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
    public ActionResult<IEnumerable<StudentDto>> GetAll()
    {
        return Ok(_studentService.GetAll());
    }

    [HttpGet("{id:int}")]
    [Authorize] // Admin or Student (if frontend filters)
    public ActionResult<StudentDto> GetById(int id)
    {
        var student = _studentService.GetById(id);
        if (student == null) return NotFound();
        return Ok(student);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public ActionResult<StudentDto> Create([FromBody] StudentCreateUpdateDto dto)
    {
        try
        {
            var created = _studentService.Create(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public ActionResult<StudentDto> Update(int id, [FromBody] StudentCreateUpdateDto dto)
    {
        try
        {
            var updated = _studentService.Update(id, dto);
            if (updated == null) return NotFound();
            return Ok(updated);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public IActionResult Delete(int id)
    {
        var success = _studentService.Delete(id);
        if (!success) return NotFound();
        return NoContent();
    }
}

