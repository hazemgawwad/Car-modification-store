using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using Ecommerce.Repository; // Adjust if your namespace is different

namespace Ecommerce.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChatController : ControllerBase
    {
        private readonly ChatService _chatService;

        public ChatController(ChatService chatService)
        {
            _chatService = chatService;
        }

        [HttpPost]
        public async Task<IActionResult> AskQuestion([FromBody] string userQuestion)
        {
            if (string.IsNullOrWhiteSpace(userQuestion))
            {
                return BadRequest("Question cannot be empty.");
            }

            var response = await _chatService.GetChatResponse(userQuestion);
            return Ok(new { response });
        }
    }
}
