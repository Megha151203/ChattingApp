import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ChatService } from '../../services/chat';
import { SignalRService } from '../../services/chat-signalr';
import { AuthService } from '../../auth/auth';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-window.html',
  styleUrls: ['./chat-window.css'],
})
export class ChatWindowComponent implements OnInit, OnDestroy {
  messages: any[] = [];
  messageText = '';
  targetLanguage = '';

  receiverId!: string;
  currentUserId!: string;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private chatService: ChatService,
    private signalRService: SignalRService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.receiverId = this.route.snapshot.paramMap.get('id')!;
    this.currentUserId = this.authService.getUserId()!;

    if (!this.receiverId || !this.currentUserId) return;

    // Load history first
    this.chatService.getChatHistory(this.receiverId).subscribe({
      next: (history) => {
        this.messages = history;
        this.cdr.detectChanges();
        this.startSignalR();
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/users']);
  }

  // ================= SIGNALR =================
  private startSignalR(): void {
    this.signalRService.startConnection();

    // 📩 Receive message
    this.signalRService.onReceiveMessage((message) => {
      const isThisChat =
        (message.senderId === this.receiverId && message.receiverId === this.currentUserId) ||
        (message.senderId === this.currentUserId && message.receiverId === this.receiverId);

      if (!isThisChat) return;
      if (this.messages.some((m) => m.id === message.id)) return;

      // 🔥 IMPORTANT: mark AI loading for receiver
      if (message.receiverId === this.currentUserId) {
        message.isLoadingSuggestions = true;
      }

      this.messages.push(message);
      this.cdr.detectChanges();

      // ⏱ Safety timeout (AI might fail)
      setTimeout(() => {
        const msg = this.messages.find((m) => m.id === message.id);
        if (msg && msg.isLoadingSuggestions) {
          msg.isLoadingSuggestions = false;
          this.cdr.detectChanges();
        }
      }, 6000);
    });

    // 🤖 Receive AI suggestions
    this.signalRService.onReceiveSuggestions((data) => {
      const msg = this.messages.find((m) => m.id === data.messageId);
      if (!msg) return;

      // Receiver only
      if (msg.receiverId !== this.currentUserId) return;

      msg.isLoadingSuggestions = false;
      msg.suggestions = data.suggestions;

      this.cdr.detectChanges();
    });
  }

  // 🖱️ Quick reply
  sendQuickReply(text: string, messageId: string): void {
    const msg = this.messages.find((m) => m.id === messageId);
    if (msg) msg.suggestions = [];

    this.messageText = text;
    this.sendMessage();
  }

  // 🚀 Send message
  sendMessage(): void {
    if (!this.messageText.trim()) return;

    // Clear old suggestions
    this.messages.forEach((m) => (m.suggestions = []));

    this.chatService
      .sendMessage({
        receiverId: this.receiverId,
        message: this.messageText,
        targetLanguage: this.targetLanguage || null,
      })
      .subscribe();

    this.messageText = '';
    this.targetLanguage = '';
  }

  ngOnDestroy(): void {
    this.signalRService.stopConnection();
  }
}
