// signalr.service.ts
import * as signalR from '@microsoft/signalr';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hub!: signalR.HubConnection;
  private started = false;

  // =============================
  // START CONNECTION
  // =============================
  startConnection(): void {
    if (this.started) return;

    this.hub = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:7162/chatHub', {
        accessTokenFactory: () => localStorage.getItem('token') || '',
      })
      .withAutomaticReconnect()
      .build();

    this.hub
      .start()
      .then(() => {
        console.log('✅ SignalR connected');
        this.started = true;
      })
      .catch((err) => console.error('❌ SignalR error:', err));
  }

  // =============================
  // STOP CONNECTION
  // =============================
  stopConnection(): void {
    if (this.hub && this.started) {
      this.hub.stop();
      this.started = false;
    }
  }

  // =============================
  // RECEIVE CHAT MESSAGE
  // =============================
  onReceiveMessage(callback: (message: any) => void): void {
    this.hub.on('ReceiveMessage', callback);
  }

  // =============================
  // RECEIVE AI SUGGESTIONS
  // =============================
  onReceiveSuggestions(
    callback: (data: { messageId: string; suggestions: string[] }) => void
  ): void {
    this.hub.on('ReceiveSuggestions', callback);
  }

  // =============================
  // USER PRESENCE
  // =============================
  onUserOnline(callback: (userId: string) => void): void {
    this.hub.on('UserOnline', callback);
  }

  onUserOffline(callback: (userId: string) => void): void {
    this.hub.on('UserOffline', callback);
  }

  // =============================
  // TYPING INDICATOR
  // =============================
  onUserTyping(callback: (userId: string) => void): void {
    this.hub.on('UserTyping', callback);
  }

  sendTyping(receiverId: string): void {
    if (!this.started) return;
    this.hub.invoke('Typing', receiverId).catch(console.error);
  }
}
