using ChatApp.API.Services;
using OpenAI.Chat;

public class AiReplyService : IAiReplyService
{
    private readonly ChatClient _chatClient;

    public AiReplyService(IConfiguration config)
    {
        _chatClient = new ChatClient(
            model: "gpt-4o-mini",
            apiKey: config["OpenAI:ApiKey"]
        );
    }

    public async Task<List<string>> GetSuggestionsAsync(string lastMessage)
    {
        var prompt = $"""
You are an assistant that suggests short, natural chat replies.

Message received:
"{lastMessage}"

Rules:
- Give ONLY 3 reply suggestions
- Each suggestion must be short
- Do NOT add numbering
- Do NOT add explanations
- Return each suggestion on a new line
""";

        var response = await _chatClient.CompleteChatAsync(prompt);

        var text = response.Value.Content[0].Text;

        return text
            .Split('\n', StringSplitOptions.RemoveEmptyEntries)
            .Select(x => x.Trim())
            .Take(3)
            .ToList();
    }
}
