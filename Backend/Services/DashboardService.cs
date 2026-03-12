using Backend.DTOs;
using Backend.Repositories;

namespace Backend.Services;

public class DashboardService : IDashboardService
{
    private readonly IStudentRepository _students;
    private readonly ICourseRepository _courses;
    private readonly IEnrollmentRepository _enrollments;
    private readonly IAttendanceRepository _attendance;
    private readonly IMarkRepository _marks;

    public DashboardService(
        IStudentRepository students,
        ICourseRepository courses,
        IEnrollmentRepository enrollments,
        IAttendanceRepository attendance,
        IMarkRepository marks)
    {
        _students = students;
        _courses = courses;
        _enrollments = enrollments;
        _attendance = attendance;
        _marks = marks;
    }

    public AdminDashboardDto GetAdminDashboard()
    {
        var totalStudents = _students.GetAll().Count();
        var totalCourses = _courses.GetAll().Count();

        var allAttendanceRecords = _courses.GetAll()
            .SelectMany(c => _attendance.GetByCourseId(c.Id))
            .ToList();

        double percentage = 0;
        if (allAttendanceRecords.Count > 0)
        {
            var presentCount = allAttendanceRecords.Count(a =>
                a.Status.Equals("Present", StringComparison.OrdinalIgnoreCase));
            percentage = presentCount * 100.0 / allAttendanceRecords.Count;
        }

        return new AdminDashboardDto
        {
            TotalStudents = totalStudents,
            TotalCourses = totalCourses,
            AttendancePercentage = Math.Round(percentage, 2)
        };
    }

    public StudentDashboardDto GetStudentDashboard(int studentId)
    {
        var enrolledCoursesCount = _enrollments.GetByStudentId(studentId).Count();

        var attendanceRecords = _attendance.GetByStudentId(studentId).ToList();
        double attendancePct = 0;
        if (attendanceRecords.Count > 0)
        {
            var presentCount = attendanceRecords.Count(a =>
                a.Status.Equals("Present", StringComparison.OrdinalIgnoreCase));
            attendancePct = presentCount * 100.0 / attendanceRecords.Count;
        }

        var marks = _marks.GetByStudentId(studentId).ToList();
        double avgMarks = marks.Count > 0 ? marks.Average(m => m.Marks) : 0;

        return new StudentDashboardDto
        {
            EnrolledCoursesCount = enrolledCoursesCount,
            AttendancePercentage = Math.Round(attendancePct, 2),
            AverageMarks = Math.Round(avgMarks, 2)
        };
    }
}

