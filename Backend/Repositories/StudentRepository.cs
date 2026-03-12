using Backend.Data;
using Backend.Models;

namespace Backend.Repositories;

public class StudentRepository : IStudentRepository
{
    private readonly DataStore _store;

    public StudentRepository(DataStore store)
    {
        _store = store;
    }

    public IEnumerable<Student> GetAll() => _store.Students;

    public Student? GetById(int id) =>
        _store.Students.FirstOrDefault(s => s.Id == id);

    public Student? GetByEmail(string email) =>
        _store.Students.FirstOrDefault(s => s.Email.Equals(email, StringComparison.OrdinalIgnoreCase));

    public void Add(Student student)
    {
        student.Id = _store.GetNextStudentId();
        _store.Students.Add(student);
    }

    public void Update(Student student)
    {
        var existing = GetById(student.Id);
        if (existing == null) return;

        existing.StudentId = student.StudentId;
        existing.Name = student.Name;
        existing.Email = student.Email;
        existing.Phone = student.Phone;
        existing.Dob = student.Dob;
        existing.Gender = student.Gender;
        existing.Address = student.Address;
        existing.EnrollmentDate = student.EnrollmentDate;
    }

    public void Delete(Student student)
    {
        _store.Students.Remove(student);
    }
}

