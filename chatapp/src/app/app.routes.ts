import { Routes } from '@angular/router';
import { authGuard } from './auth/auth-guard';

export const routes: Routes = [
  // ================= AUTH =================
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register').then((m) => m.RegisterComponent),
  },

  // ================= USERS LIST =================
  {
    path: 'users',
    canActivate: [authGuard],
    loadComponent: () => import('./chat/users-list/users-list').then((m) => m.UsersList),
  },

  // ================= CHAT WINDOW =================
  {
    path: 'chat/:id', // ✅ ONLY this
    loadComponent: () =>
      import('./chat/chat-window/chat-window').then((m) => m.ChatWindowComponent),
  },

  // ================= DEFAULT =================
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  // ================= FALLBACK =================
  {
    path: '**',
    redirectTo: 'login',
  },
];
