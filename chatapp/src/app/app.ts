import { Component, signal } from '@angular/core';

import { CommonModule } from '@angular/common';
import { AuthService } from './auth/auth';
import { filter } from 'rxjs/operators';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  title = signal('ChatApp');
  showNavbar = true;

  constructor(public authService: AuthService, private router: Router) {
    // ✅ Hide navbar on login & register
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const authRoutes = ['/login', '/register'];
        this.showNavbar = !authRoutes.includes(event.urlAfterRedirects);
      });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
