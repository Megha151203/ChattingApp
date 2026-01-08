namespace ChatApp.API.Models.Dto
{
    public class SendMessageDto
    {
        public Guid ReceiverId { get; set; }
        public string Message { get; set; } 
        public string? TargetLanguage { get; set; } 
    }
}
