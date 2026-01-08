using System.Text;
using System.Text.Json;

namespace ChatApp.API.Services
{
    public class TranslationService : ITranslationService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _config;

        public TranslationService(HttpClient httpClient, IConfiguration config)
        {
            _httpClient = httpClient;
            _config = config;
        }

        public async Task<string> TranslateAsync(string text, string targetLanguage)
        {
            if (string.IsNullOrWhiteSpace(text))
                return text;

            targetLanguage = targetLanguage?.Trim().ToLower();

            if (string.IsNullOrWhiteSpace(targetLanguage) || targetLanguage == "en")
                return text;

            Console.WriteLine("🔹 Translation API called");
            Console.WriteLine($"Input Text: {text}");
            Console.WriteLine($"Target Lang: {targetLanguage}");

            var request = new HttpRequestMessage(
                HttpMethod.Post,
                _config["RapidApi:Url"]
            );

            request.Headers.Add("X-RapidAPI-Key", _config["RapidApi:Key"]);
            request.Headers.Add("X-RapidAPI-Host", _config["RapidApi:Host"]);

            // ✅ CORRECT BODY FOR google-translate113
            var body = new
            {
                from = "en",
                to = targetLanguage,
                text = text
            };

            request.Content = new StringContent(
                JsonSerializer.Serialize(body),
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.SendAsync(request);
            var raw = await response.Content.ReadAsStringAsync();

            Console.WriteLine("RapidAPI RAW RESPONSE:");
            Console.WriteLine(raw);

            if (!response.IsSuccessStatusCode)
                return text;

            using var doc = JsonDocument.Parse(raw);

          
            if (doc.RootElement.TryGetProperty("trans", out var translated))
            {
                return translated.GetString() ?? text;
            }

            return text;
        }
    }
}
