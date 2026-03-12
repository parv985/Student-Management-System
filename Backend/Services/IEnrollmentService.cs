using Backend.DTOs;
using Backend.Models;

namespace Backend.Services;

public interface IEnrollmentService
{
    EnrollmentDto Enroll(EnrollmentCreateDto dto);
    IEnumerable<EnrollmentDto> GetByStudent(int studentId);
    IEnumerable<Student> GetStudentsByCourse(int courseId);
}

