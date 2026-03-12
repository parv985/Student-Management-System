using Backend.Data;
using Backend.Models;

namespace Backend.Repositories;

public class UserRepository : IUserRepository
{
    private readonly DataStore _store;

    public UserRepository(DataStore store)
    {
        _store = store;
    }

    public User? GetByEmail(string email) =>
        _store.Users.FirstOrDefault(u => u.Email.Equals(email, StringComparison.OrdinalIgnoreCase));

    public User? GetById(int id) =>
        _store.Users.FirstOrDefault(u => u.Id == id);

    public void Add(User user)
    {
        user.Id = _store.GetNextUserId();
        _store.Users.Add(user);
    }
}

