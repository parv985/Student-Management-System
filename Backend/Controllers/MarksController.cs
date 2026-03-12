using Backend.DTOs;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MarksController : ControllerBase
{
    private readonly IMarkService _markService;

    public MarksController(IMarkService markService)
    {
        _markService = markService;
    }

    // POST /api/marks
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public ActionResult<MarkDto> Add([FromBody] MarkCreateDto dto)
    {
        try
        {
            var created = _markService.Add(dto);
            return Ok(created);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    // GET /api/marks/student/{studentId}
    [HttpGet("student/{studentId:int}")]
    [Authorize]
    public ActionResult<IEnumerable<MarkDto>> GetByStudent(int studentId)
    {
        var list = _markService.GetByStudent(studentId);
        return Ok(list);
    }
}

