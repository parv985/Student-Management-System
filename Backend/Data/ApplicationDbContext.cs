using AcademicHub.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AcademicHub.Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<Attendance> Attendances => Set<Attendance>();
    public DbSet<Mark> Marks => Set<Mark>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");
            entity.HasKey(u => u.Id);
            entity.HasIndex(u => u.Email).IsUnique();
            entity.Property(u => u.Email).IsRequired().HasMaxLength(256);
            entity.Property(u => u.PasswordHash).IsRequired();
            entity.Property(u => u.Role).IsRequired().HasMaxLength(50);
            entity.Property(u => u.CreatedAt)
                .HasColumnName("created_at")
                .HasDefaultValueSql("NOW()");
        });

        // Student
        modelBuilder.Entity<Student>(entity =>
        {
            entity.ToTable("students");
            entity.HasKey(s => s.Id);
            entity.HasIndex(s => s.StudentId).IsUnique();
            entity.HasIndex(s => s.Email).IsUnique();

            entity.Property(s => s.StudentId).HasColumnName("student_id").IsRequired().HasMaxLength(50);
            entity.Property(s => s.Name).IsRequired().HasMaxLength(200);
            entity.Property(s => s.Email).IsRequired().HasMaxLength(256);
            entity.Property(s => s.Phone).HasMaxLength(20);
            entity.Property(s => s.Gender).HasMaxLength(20);
            entity.Property(s => s.Address).HasMaxLength(500);
            entity.Property(s => s.EnrollmentDate).HasColumnName("enrollment_date");
        });

        // Course
        modelBuilder.Entity<Course>(entity =>
        {
            entity.ToTable("courses");
            entity.HasKey(c => c.Id);
            entity.HasIndex(c => c.CourseId).IsUnique();

            entity.Property(c => c.CourseId).HasColumnName("course_id").IsRequired().HasMaxLength(50);
            entity.Property(c => c.CourseName).HasColumnName("course_name").IsRequired().HasMaxLength(200);
            entity.Property(c => c.Department).HasMaxLength(100);
            entity.Property(c => c.Instructor).HasMaxLength(200);
        });

        // Enrollment (many-to-many Student-Course)
        modelBuilder.Entity<Enrollment>(entity =>
        {
            entity.ToTable("enrollments");
            entity.HasKey(e => e.Id);

            entity.HasIndex(e => new { e.StudentId, e.CourseId }).IsUnique();

            entity.HasOne(e => e.Student)
                .WithMany(s => s.Enrollments)
                .HasForeignKey(e => e.StudentId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Course)
                .WithMany(c => c.Enrollments)
                .HasForeignKey(e => e.CourseId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Attendance
        modelBuilder.Entity<Attendance>(entity =>
        {
            entity.ToTable("attendance");
            entity.HasKey(a => a.Id);

            entity.Property(a => a.Status).IsRequired().HasMaxLength(20);

            entity.HasOne(a => a.Student)
                .WithMany(s => s.AttendanceRecords)
                .HasForeignKey(a => a.StudentId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(a => a.Course)
                .WithMany(c => c.AttendanceRecords)
                .HasForeignKey(a => a.CourseId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Marks
        modelBuilder.Entity<Mark>(entity =>
        {
            entity.ToTable("marks");
            entity.HasKey(m => m.Id);

            entity.Property(m => m.Grade).HasMaxLength(5);

            entity.HasOne(m => m.Student)
                .WithMany(s => s.Marks)
                .HasForeignKey(m => m.StudentId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(m => m.Course)
                .WithMany(c => c.Marks)
                .HasForeignKey(m => m.CourseId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}

