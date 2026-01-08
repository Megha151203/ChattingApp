using ChatApp.API.Data.IRepository;
using ChatApp.API.Models;
using ChatApp.API.Models.Dto;
using ChatApp.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;

[Authorize]
[ApiController]
[Route("api/chat")]
public class ChatController : ControllerBase
{
    private readonly IMessageRepository _messageRepository;
    private readonly IHubContext<ChatHub> _hubContext;
    private readonly IAiReplyService _aiReplyService;
    private readonly ITranslationService _translationService;

    public ChatController(
        IMessageRepository messageRepository,
        IHubContext<ChatHub> hubContext,
        IAiReplyService aiReplyService,
        ITranslationService translationService
    )
    {
        _messageRepository = messageRepository;
        _hubContext = hubContext;
        _aiReplyService = aiReplyService;
        _translationService = translationService;
    }

    // ===================== SEND MESSAGE =====================
    [HttpPost("send")]
    public async Task<IActionResult> SendMessage(SendMessageDto dto)
    {
        var senderId = Guid.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)!
        );

        if (dto.ReceiverId == senderId)
            return BadRequest("Cannot send message to yourself.");

        string? translatedText = null;

        // 🌐 Optional translation
        if (!string.IsNullOrWhiteSpace(dto.TargetLanguage))
        {
            translatedText = await _translationService.TranslateAsync(
                dto.Message,
                dto.TargetLanguage
            );
        }

        // ✅ Save message
        var savedMessage = new Message
        {
            Id = Guid.NewGuid(),
            SenderId = senderId,
            ReceiverId = dto.ReceiverId,
            OriginalMessage = dto.Message,
            TranslatedMessage = translatedText,
            TargetLanguage = dto.TargetLanguage,
            SentAt = DateTime.UtcNow
        };

        await _messageRepository.AddAsync(savedMessage);
        await _messageRepository.SaveChangesAsync();

        // 📩 Send message to BOTH users
        await _hubContext.Clients
            .Users(senderId.ToString(), dto.ReceiverId.ToString())
            .SendAsync("ReceiveMessage", savedMessage);

        // =====================================================
        // 🤖 AI SUGGESTIONS → RECEIVER ONLY (🔥 FIXED)
        // =====================================================
        var baseText = savedMessage.TranslatedMessage
                       ?? savedMessage.OriginalMessage;

        var suggestions = await _aiReplyService.GetSuggestionsAsync(baseText);

        if (suggestions != null && suggestions.Any())
        {
            await _hubContext.Clients
                .User(savedMessage.ReceiverId.ToString()) // ✅ ONLY RECEIVER
                .SendAsync("ReceiveSuggestions", new
                {
                    messageId = savedMessage.Id,
                    suggestions
                });
        }

        return Ok(savedMessage);
    }

    // ===================== CHAT HISTORY =====================
    [HttpGet("history/{otherUserId}")]
    public async Task<IActionResult> GetHistory(Guid otherUserId)
    {
        var userId = Guid.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)!
        );

        if (userId == otherUserId)
            return BadRequest("Invalid chat user.");

        var messages = await _messageRepository
            .GetChatHistoryAsync(userId, otherUserId);

        return Ok(messages);
    }

    // ===================== AI SUGGESTIONS (OPTIONAL API) =====================
    [HttpPost("ai-suggestions")]
    public async Task<IActionResult> GetAiSuggestions([FromBody] AiPromptDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Message))
            return BadRequest("Message is required");

        var suggestions = await _aiReplyService
            .GetSuggestionsAsync(dto.Message);

        return Ok(suggestions);
    }
}
