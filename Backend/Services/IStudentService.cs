using Backend.DTOs;

namespace Backend.Services;

public interface IStudentService
{
    IEnumerable<StudentDto> GetAll();
    StudentDto? GetById(int id);
    StudentDto Create(StudentCreateUpdateDto dto);
    StudentDto? Update(int id, StudentCreateUpdateDto dto);
    bool Delete(int id);
}

