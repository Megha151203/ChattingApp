namespace ChatApp.API.Models
{
    public class Message
    {

        public Guid Id { get; set; }
        public Guid SenderId { get; set; }
        public Guid ReceiverId { get; set; }
       
        public string OriginalMessage { get; set; } = null!;
        public string? TranslatedMessage { get; set; }
        public string? TargetLanguage { get; set; }

        public DateTime SentAt { get; set; } = DateTime.UtcNow;
    }

}
