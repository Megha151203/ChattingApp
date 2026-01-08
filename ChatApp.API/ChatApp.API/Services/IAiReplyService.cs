namespace ChatApp.API.Services
{
    public interface IAiReplyService
    {
        Task<List<string>> GetSuggestionsAsync(string lastMessage);
    }

}
