using ChatApp.API.Models;

namespace ChatApp.API.Data.IRepository
{
    public interface IUserRepository
    {
        Task<User?> GetByEmailAsync(string email);
        Task<User?> GetByIdAsync(Guid id);
        Task AddAsync(User user);
        Task SaveChangesAsync();
        Task UpdateLanguageAsync(Guid userId, string language);
    }
}
