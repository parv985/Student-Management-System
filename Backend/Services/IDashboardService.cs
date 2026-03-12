using Backend.DTOs;

namespace Backend.Services;

public interface IDashboardService
{
    AdminDashboardDto GetAdminDashboard();
    StudentDashboardDto GetStudentDashboard(int studentId);
}

