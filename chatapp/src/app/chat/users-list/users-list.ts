import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { UsersService } from '../../services/users';
import { SignalRService } from '../../services/chat-signalr';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './users-list.html',
  styleUrls: ['./users-list.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersList implements OnInit {
  users: any[] = [];
  currentUserId = localStorage.getItem('userId');
  activeChatUserId: string | null = null;

  popupText = '';
  showPopup = false;

  constructor(
    private usersService: UsersService,
    private signalR: SignalRService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.activeChatUserId = this.router.url.startsWith('/chat')
      ? this.router.url.split('/').pop()!
      : null;

    this.loadUsers();
    this.startSignalR();
  }

  loadUsers() {
    this.usersService.getUsers().subscribe((res) => {
      this.users = res
        .filter((u: any) => (u.id || u.Id) !== this.currentUserId)
        .map((u: any) => ({
          ...u,
          online: false,
          unreadCount: 0,
          lastMessage: '',
          muted: false,
          typing: false,
        }));

      this.cdr.markForCheck();
    });
  }

  startSignalR() {
    this.signalR.startConnection();

    // 🔔 Message received
    this.signalR.onReceiveMessage((msg) => {
      if (msg.senderId === this.currentUserId) return;

      const user = this.users.find((u) => (u.id || u.Id) === msg.senderId);
      if (!user) return;

      user.lastMessage = msg.translatedMessage || msg.originalMessage;

      if (this.activeChatUserId !== msg.senderId) {
        user.unreadCount++;
        if (!user.muted) this.showToast(user);
      }

      this.moveToTop(user);
      this.cdr.markForCheck();
    });

    // 🟢 Online
    this.signalR.onUserOnline((id) => {
      const u = this.users.find((x) => (x.id || x.Id) === id);
      if (u) u.online = true;
      this.cdr.markForCheck();
    });

    // ⚫ Offline
    this.signalR.onUserOffline((id) => {
      const u = this.users.find((x) => (x.id || x.Id) === id);
      if (u) u.online = false;
      this.cdr.markForCheck();
    });

    // ✍️ Typing
    this.signalR.onUserTyping((id) => {
      const u = this.users.find((x) => (x.id || x.Id) === id);
      if (!u) return;

      u.typing = true;
      this.cdr.markForCheck();

      setTimeout(() => {
        u.typing = false;
        this.cdr.markForCheck();
      }, 1500);
    });
  }

  openChat(userId: string) {
    this.activeChatUserId = userId;
    const u = this.users.find((x) => (x.id || x.Id) === userId);
    if (u) u.unreadCount = 0;

    this.router.navigate(['/chat', userId]);
    this.cdr.markForCheck();
  }

  toggleMute(user: any, e: Event) {
    e.stopPropagation();
    user.muted = !user.muted;
  }

  private moveToTop(user: any) {
    this.users = [user, ...this.users.filter((u) => u !== user)];
  }

  private showToast(user: any) {
    this.popupText = `New message from ${user.email || user.name}`;
    this.showPopup = true;

    setTimeout(() => {
      this.showPopup = false;
      this.cdr.markForCheck();
    }, 2500);
  }
}
