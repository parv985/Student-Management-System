using Backend.Models;

namespace Backend.Repositories;

public interface IUserRepository
{
    User? GetByEmail(string email);
    User? GetById(int id);
    void Add(User user);
}

