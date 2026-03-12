using Backend.DTOs;

namespace Backend.Services;

public interface IAttendanceService
{
    AttendanceDto Add(AttendanceCreateDto dto);
    IEnumerable<AttendanceDto> GetByCourse(int courseId);
}

