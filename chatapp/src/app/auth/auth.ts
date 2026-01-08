import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // ✅ Proxy-based relative URL
  private readonly apiUrl = `/api/auth`;

  constructor(private http: HttpClient) {}

  // ================= REGISTER =================
  register(data: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  // ================= LOGIN =================
  login(data: { email: string; password: string }): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(`${this.apiUrl}/login`, data);
  }

  // ================= TOKEN =================
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // ================= CURRENT USER ID =================
  getUserId(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return (
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || null
      );
    } catch {
      return null;
    }
  }

  // ================= LOGOUT =================
  logout(): void {
    localStorage.removeItem('token');
  }
}
