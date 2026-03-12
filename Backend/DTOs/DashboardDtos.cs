namespace Backend.DTOs;

public class AdminDashboardDto
{
    public int TotalStudents { get; set; }
    public int TotalCourses { get; set; }
    public double AttendancePercentage { get; set; }
}

public class StudentDashboardDto
{
    public int EnrolledCoursesCount { get; set; }
    public double AttendancePercentage { get; set; }
    public double AverageMarks { get; set; }
}

