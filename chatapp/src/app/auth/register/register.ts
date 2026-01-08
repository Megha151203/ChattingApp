import { Component, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class RegisterComponent {
  email = '';
  password = '';

  // 🔔 POPUP STATE
  showPopup = false;
  popupMessage = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private zone: NgZone // 🔥 IMPORTANT
  ) {}

  register(form: any): void {
    // reset popup safely
    this.hidePopup();

    // ================= VALIDATION =================
    if (!this.email || !this.password) {
      return this.showError('Email and password are required');
    }

    if (!this.isValidEmail(this.email)) {
      return this.showError('Please enter a valid email address');
    }

    if (this.password.length < 6) {
      return this.showError('Password must be at least 6 characters');
    }

    // ================= API CALL =================
    this.auth
      .register({
        email: this.email,
        password: this.password,
      })
      .subscribe({
        next: () => {
          this.showSuccess('Registration successful!');

          // ⏱ navigate safely inside Angular zone
          this.zone.run(() => {
            setTimeout(() => {
              this.router.navigate(['/login']);
            }, 1200);
          });
        },
        error: () => {
          this.showError('User already exists');
        },
      });
  }

  // ================= POPUP HELPERS =================
  private showError(message: string): void {
    this.popupMessage = message;
    this.showPopup = true;
    this.cdr.detectChanges();
  }

  private showSuccess(message: string): void {
    this.popupMessage = message;
    this.showPopup = true;
    this.cdr.detectChanges();
  }

  closePopup(): void {
    this.hidePopup();
  }

  private hidePopup(): void {
    this.showPopup = false;
    this.popupMessage = '';
    this.cdr.detectChanges();
  }

  // ================= UTILS =================
  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
