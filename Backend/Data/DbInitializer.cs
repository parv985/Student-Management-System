using AcademicHub.Api.Models;
using BCrypt.Net;
using Microsoft.EntityFrameworkCore;

namespace AcademicHub.Api.Data;

public static class DbInitializer
{
    public static void Seed(ApplicationDbContext db)
    {
        // Apply pending migrations
        db.Database.Migrate();

        // Seed default admin user if not present
        const string adminEmail = "admin123@edu.in";
        const string adminPassword = "admin@123";

        if (!db.Users.Any(u => u.Email == adminEmail))
        {
            var adminUser = new User
            {
                Email = adminEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
                Role = "Admin",
                CreatedAt = DateTime.UtcNow
            };

            db.Users.Add(adminUser);
            db.SaveChanges();
        }
    }
}

