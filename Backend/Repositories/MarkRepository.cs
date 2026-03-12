using Backend.Data;
using Backend.Models;

namespace Backend.Repositories;

public class MarkRepository : IMarkRepository
{
    private readonly DataStore _store;

    public MarkRepository(DataStore store)
    {
        _store = store;
    }

    public void Add(Mark mark)
    {
        mark.Id = _store.GetNextMarkId();
        _store.Marks.Add(mark);
    }

    public IEnumerable<Mark> GetByStudentId(int studentId) =>
        _store.Marks.Where(m => m.StudentId == studentId);
}

