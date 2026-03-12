using Backend.DTOs;

namespace Backend.Services;

public interface IMarkService
{
    MarkDto Add(MarkCreateDto dto);
    IEnumerable<MarkDto> GetByStudent(int studentId);
}

