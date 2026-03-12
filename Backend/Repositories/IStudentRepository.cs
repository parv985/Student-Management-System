using Backend.Models;

namespace Backend.Repositories;

public interface IStudentRepository
{
    IEnumerable<Student> GetAll();
    Student? GetById(int id);
    Student? GetByEmail(string email);
    void Add(Student student);
    void Update(Student student);
    void Delete(Student student);
}

