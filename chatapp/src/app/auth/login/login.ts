import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  isLoggedIn = false;

  // 🔔 POPUP
  showPopup = false;
  popupMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef // 🔥 FIX
  ) {
    this.isLoggedIn = this.authService.isLoggedIn();
  }

  login(form: NgForm) {
    // reset popup
    this.showPopup = false;
    this.cdr.detectChanges();

    // ✅ INSTANT CLIENT-SIDE VALIDATION
    if (!this.email || !this.password) {
      this.popupMessage = 'Email and password are required';
      this.showPopup = true;
      this.cdr.detectChanges(); // 🔥 force repaint
      return;
    }

    if (!this.isValidEmail(this.email)) {
      this.popupMessage = 'Please enter a valid email address';
      this.showPopup = true;
      this.cdr.detectChanges(); // 🔥 force repaint
      return;
    }

    if (this.password.length < 6) {
      this.popupMessage = 'Password must be at least 6 characters';
      this.showPopup = true;
      this.cdr.detectChanges(); // 🔥 force repaint
      return;
    }

    if (this.loading) return;

    this.loading = true;
    this.cdr.detectChanges();

    this.authService
      .login({
        email: this.email,
        password: this.password,
      })
      .subscribe({
        next: (res: { token: string }) => {
          localStorage.setItem('token', res.token);
          this.isLoggedIn = true;
          this.loading = false;
          this.cdr.detectChanges();
          this.router.navigate(['/users']);
        },
        error: () => {
          this.loading = false;
          this.popupMessage = 'Invalid email or password';
          this.showPopup = true;

          // 🔥 THIS LINE FIXES THE DELAY
          this.cdr.detectChanges();
        },
      });
  }

  closePopup() {
    this.showPopup = false;
    this.cdr.detectChanges();
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
