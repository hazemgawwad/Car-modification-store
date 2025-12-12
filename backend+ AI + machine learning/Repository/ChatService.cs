using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace Ecommerce.Repository
{
    public class ChatService
    {
        private readonly HttpClient _httpClient;
        private const string GeminiApiKey = "AIzaSyANS0jECrlxDjOm4IO_1sqL2YrwoTsn0sg"; // Replace with your actual Gemini API key
        private const string GeminiEndpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"; // Corrected Endpoint for Gemini

        public ChatService(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<string> GetChatResponse(string userQuestion)
        {
            // Prepare a combined prompt (system message + user question).
            // This is your assistant's instruction + user question in one message
            var promptText = "You are a car parts assistant.questions should be asking for a car realted product and would it fit to a certain car, don't ask questions give general answers and keep  short and simple answer and always give an asnwer . " +
                             "If a question is unrelated, say: 'Sorry, I can only help with car parts-related questions.'\n\n" +
                             "User question: " + userQuestion;

            // Construct the request body
            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        role = "user", // Gemini expects only 'user' role
                        parts = new[]
                        {
                            new { text = promptText }
                        }
                    }
                }
            };

            // Create the HTTP request with API key appended to the URL
            var request = new HttpRequestMessage(HttpMethod.Post, $"{GeminiEndpoint}?key={GeminiApiKey}");
            request.Content = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");

            // Send the request and get the response
            var response = await _httpClient.SendAsync(request);
            var responseContent = await response.Content.ReadAsStringAsync();

            // Check if the response was successful
            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException($"Gemini API error: {response.StatusCode} — {responseContent}");
            }

            try
            {
                // Parse the JSON response to extract the generated text
                using var doc = JsonDocument.Parse(responseContent);
                var generatedText = doc.RootElement
                    .GetProperty("candidates")[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString();

                // Return the generated text without any additional formatting
                return generatedText?.Trim();
            }
            catch (JsonException ex)
            {
                // Handle any parsing errors
                Console.WriteLine($"Error parsing JSON response: {ex.Message}. Response Content: {responseContent}");
                throw;
            }
        }
    }
}
