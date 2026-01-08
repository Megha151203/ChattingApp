using ChatApp.API.Models;

namespace ChatApp.API.Services
{
    public interface IJwtService
    {
        string GenerateToken(User user);
    }
}
