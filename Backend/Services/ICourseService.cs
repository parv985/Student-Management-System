using Backend.DTOs;

namespace Backend.Services;

public interface ICourseService
{
    IEnumerable<CourseDto> GetAll();
    CourseDto Create(CourseCreateUpdateDto dto);
    CourseDto? Update(int id, CourseCreateUpdateDto dto);
    bool Delete(int id);
}

