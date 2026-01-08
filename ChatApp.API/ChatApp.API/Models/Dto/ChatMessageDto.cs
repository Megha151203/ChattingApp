namespace ChatApp.API.Models.Dto
{
    public class ChatMessageDto
    {
        public Guid SenderId { get; set; }
        public string OriginalMessage { get; set; }
        public string? TranslatedMessage { get; set; }
        public DateTime SentAt { get; set; }
    }
}
