import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [FormsModule, CommonModule]
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  showPassword = false;
  passwordFocus = false;
  emailFocus = false;

  // Forgot password fields
  forgotMode = false;
  forgotEmail = '';
  forgotStep = 1;
  newPassword = '';
  confirmNewPassword = '';
  forgotError = '';
  forgotSuccess = '';
  showForgotPassword = false;
  showforgotConfirmPassword = false;
  forgetEmailFocus = false;
  newPasswordFocus = false;
  confirmNewPasswordFocus = false;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  login() {
    if (!this.email || !this.password) {
      this.error = 'Email and password are required';
      return;
    }
    if (!this.email.includes('@')) {
      this.error = 'Please enter a valid email address';
      return;
    }
    this.error = '';

    // Try admin login first
    this.auth.adminLogin(this.email, this.password).subscribe({
      next: res => {
        localStorage.setItem('adminToken', res.token);
        localStorage.setItem('isAdmin', 'true');
        this.router.navigate(['/admin']);
      },
      error: () => {
        // If not admin, try user login
        this.auth.login(this.email, this.password).subscribe({
          next: res => {
            localStorage.setItem('token', res.token);
            localStorage.setItem('username', res.username);
            localStorage.setItem('userId', res.userId);
            this.router.navigate(['/']);
          },
          error: err => {
            this.error = err.error.message || 'Invalid credentials';
          }
        });
      }
    });
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }

  forgotPassword() {
    this.forgotMode = true;
    this.forgotStep = 1;
    this.forgotEmail = '';
    this.newPassword = '';
    this.confirmNewPassword = '';
    this.forgotError = '';
    this.forgotSuccess = '';
  }

  checkForgotEmail() {
    if (!this.forgotEmail || !this.forgotEmail.includes('@')) {
      this.forgotError = 'Please enter a valid email address';
      return;
    }
    this.auth.checkEmail(this.forgotEmail).subscribe({
      next: () => {
        this.forgotStep = 2;
        this.forgotError = '';
      },
      error: err => {
        this.forgotError = err.error.message || 'Email not found';
      }
    });
  }

  updateForgotPassword() {
    if (!this.newPassword || !this.confirmNewPassword) {
      this.forgotError = 'Please enter and confirm your new password';
      return;
    }
    if (this.newPassword !== this.confirmNewPassword) {
      this.forgotError = 'Passwords do not match';
      return;
    }
    if (
      !/[A-Z]/.test(this.newPassword) ||
      !/[0-9]/.test(this.newPassword) ||
      !/[!@#$%^&*(),.?":{}|<>]/.test(this.newPassword)
    ) {
      this.forgotError = 'Password must contain at least one uppercase letter, one number, and one special character.';
      return;
    }
    this.auth.updatePassword(this.forgotEmail, this.newPassword).subscribe({
      next: () => {
        this.forgotSuccess = 'Password updated successfully! You can now log in.';
        this.forgotError = '';
        setTimeout(() => {
          this.forgotMode = false;
        }, 1500);
      },
      error: err => {
        this.forgotError = err.error.message || 'Could not update password';
      }
      });
  }
}