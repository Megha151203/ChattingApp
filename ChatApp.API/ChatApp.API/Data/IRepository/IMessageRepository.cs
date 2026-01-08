using ChatApp.API.Models;

namespace ChatApp.API.Data.IRepository
{
    public interface IMessageRepository
    {
        Task AddAsync(Message message);
        Task<List<Message>> GetChatHistoryAsync(Guid userId, Guid otherUserId);
        Task SaveChangesAsync();
    }
}
