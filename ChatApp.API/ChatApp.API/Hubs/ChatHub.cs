using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;

[Authorize]
public class ChatHub : Hub
{
 
    public override async Task OnConnectedAsync()
    {
        var userId = Context.UserIdentifier;
        var claimId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        Console.WriteLine("===== SIGNALR CONNECTED =====");
        Console.WriteLine($"UserIdentifier : {userId}");
        Console.WriteLine($"Claim NameId   : {claimId}");
        Console.WriteLine("============================");

        if (!string.IsNullOrEmpty(userId))
        {
                        await Clients.Others.SendAsync("UserOnline", userId);
        }

        await base.OnConnectedAsync();
    }

    
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = Context.UserIdentifier;

        Console.WriteLine("===== SIGNALR DISCONNECTED =====");
        Console.WriteLine($"UserIdentifier : {userId}");
        Console.WriteLine($"Error          : {exception?.Message}");
        Console.WriteLine("================================");

        if (!string.IsNullOrEmpty(userId))
        {
         
            await Clients.Others.SendAsync("UserOffline", userId);
        }

        await base.OnDisconnectedAsync(exception);
    }

    public async Task Typing(string receiverId)
    {
        var senderId = Context.UserIdentifier;

        if (string.IsNullOrEmpty(senderId) || string.IsNullOrEmpty(receiverId))
            return;

       
        await Clients.User(receiverId)
            .SendAsync("UserTyping", senderId);
    }
}
