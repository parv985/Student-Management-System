using Backend.DTOs;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CoursesController : ControllerBase
{
    private readonly ICourseService _courseService;

    public CoursesController(ICourseService courseService)
    {
        _courseService = courseService;
    }

    [HttpGet]
    [Authorize]
    public ActionResult<IEnumerable<CourseDto>> GetAll()
    {
        return Ok(_courseService.GetAll());
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public ActionResult<CourseDto> Create([FromBody] CourseCreateUpdateDto dto)
    {
        var created = _courseService.Create(dto);
        return CreatedAtAction(nameof(GetAll), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public ActionResult<CourseDto> Update(int id, [FromBody] CourseCreateUpdateDto dto)
    {
        var updated = _courseService.Update(id, dto);
        if (updated == null) return NotFound();
        return Ok(updated);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public IActionResult Delete(int id)
    {
        var success = _courseService.Delete(id);
        if (!success) return NotFound();
        return NoContent();
    }
}

