import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service'; // Import AuthService

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css'],
  imports: [FormsModule, CommonModule]
})
export class SignupComponent {
  username = '';
  phone = '';
  email = '';
  password = '';
  message = '';
  confirmPassword: string = '';
  error: string | undefined;
  showPassword = false;
  showConfirmPassword = false;
  passwordFocus = false;
  confirmPasswordFocus = false;
  nameFocus = false;
  emailFocus = false;
  phoneFocus = false;
  constructor(private auth: AuthService, private router: Router) {}
    // Sneak, then close eyes after a short peek
  onConfirmPasswordFocus() {
    this.confirmPasswordFocus = true;
    this.passwordFocus = false;
    setTimeout(() => {
      if (this.confirmPasswordFocus) {
        this.confirmPasswordFocus = false;
        this.passwordFocus = true;
      }
    }, 600); // Sneak for 0.6s, then close eyes
  }
 signup() {
  if (!this.email.includes('@')) {
    this.error = 'Please enter a valid email address';
    this.message = '';
    return;
  }
  const password = this.password;
  if (
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[!@#$%^&*(),.?":{}|<>]/.test(password)
  ) {
    this.error = 'Password must contain at least one uppercase letter, one number, and one special character.';
    this.message = '';
    return;
  }
  if (this.password !== this.confirmPassword) {
    this.error = 'Passwords do not match';
    this.message = '';
    return;
  }
  this.error = '';
  this.auth.register(this.username, this.phone, this.email, this.password).subscribe({
    next: () => {
      // After successful registration, log the user in automatically
      this.auth.login(this.email, this.password).subscribe({
        next: res => {
          localStorage.setItem('token', res.token);
          localStorage.setItem('userId', res.userId);
          // Fetch user profile from backend using userId
          this.auth.getProfile(res.userId).subscribe({
            next: profile => {
              localStorage.setItem('username', profile.username);
              // Store other details if needed
              this.message = 'Registration successful! Redirecting...';
              setTimeout(() => this.router.navigate(['/']), 1000);
            },
            error: () => {
              this.message = '';
              this.error = 'Could not fetch user profile after registration.';
            }
          });
        },
        error: err => {
          this.message = '';
          this.error = 'Auto-login failed. Please login manually.';
        }
      });
    },
    error: err => {
      this.message = '';
      this.error = err.error.message || 'Registration failed';
    }
  });
}

  goToLogin() {
    this.router.navigate(['/login']);
  }
ngOnInit(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
} 