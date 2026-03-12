using Backend.Models;

namespace Backend.Repositories;

public interface IMarkRepository
{
    void Add(Mark mark);
    IEnumerable<Mark> GetByStudentId(int studentId);
}

