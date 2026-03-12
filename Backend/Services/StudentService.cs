using System.Text.RegularExpressions;
using Backend.DTOs;
using Backend.Models;
using Backend.Repositories;

namespace Backend.Services;

public class StudentService : IStudentService
{
    private readonly IStudentRepository _students;

    public StudentService(IStudentRepository students)
    {
        _students = students;
    }

    public IEnumerable<StudentDto> GetAll() =>
        _students.GetAll().Select(ToDto);

    public StudentDto? GetById(int id)
    {
        var s = _students.GetById(id);
        return s == null ? null : ToDto(s);
    }

    public StudentDto Create(StudentCreateUpdateDto dto)
    {
        ValidateStudent(dto, isNew: true);

        var model = new Student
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

        _students.Add(model);
        return ToDto(model);
    }

    public StudentDto? Update(int id, StudentCreateUpdateDto dto)
    {
        var existing = _students.GetById(id);
        if (existing == null) return null;

        ValidateStudent(dto, isNew: false, existingId: id);

        existing.StudentId = dto.StudentId;
        existing.Name = dto.Name;
        existing.Email = dto.Email;
        existing.Phone = dto.Phone;
        existing.Dob = dto.Dob;
        existing.Gender = dto.Gender;
        existing.Address = dto.Address;
        existing.EnrollmentDate = dto.EnrollmentDate;

        _students.Update(existing);
        return ToDto(existing);
    }

    public bool Delete(int id)
    {
        var existing = _students.GetById(id);
        if (existing == null) return false;
        _students.Delete(existing);
        return true;
    }

    private void ValidateStudent(StudentCreateUpdateDto dto, bool isNew, int? existingId = null)
    {
        if (!Regex.IsMatch(dto.Phone, "^[0-9]{10}$"))
        {
            throw new InvalidOperationException("Phone number must be exactly 10 digits.");
        }

        if (string.IsNullOrWhiteSpace(dto.Email) || !dto.Email.Contains('@'))
        {
            throw new InvalidOperationException("Invalid email.");
        }

        var existing = _students.GetByEmail(dto.Email);
        if (isNew && existing != null)
            throw new InvalidOperationException("Email must be unique.");
        if (!isNew && existing != null && existing.Id != existingId)
            throw new InvalidOperationException("Email must be unique.");
    }

    private static StudentDto ToDto(Student s) => new()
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
}

