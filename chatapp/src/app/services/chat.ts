import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private apiUrl = `${environment.apiBaseUrl}/api/chat`;

  constructor(private http: HttpClient) {}

  // 🔹 Load chat history
  getChatHistory(otherUserId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/history/${otherUserId}`);
  }

  // 🔹 Send message (with optional language support)
  sendMessage(data: {
    receiverId: string;
    message: string;
    targetLanguage?: string | null;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/send`, data);
  }

  // 🤖 Test AI (backend OpenAI check)
  getAiSuggestions(message: string) {
    return this.http.post<string[]>(`${this.apiUrl}/ai-suggestions`, { message });
  }
}
