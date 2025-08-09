import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api';


  constructor(private http: HttpClient) {}

  // Register user
  register(username: string, phone: string, email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, { username, phone, email, password });
  }

  // Login user
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }

  // Admin login
  adminLogin(username: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/login`, { username, password });
  }

  // Get user profile
  getProfile(userId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/profile/${userId}`);
  }

  // Update user profile
  updateProfile(userId: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/profile/${userId}`, data);
  }

  // Check if email exists
  checkEmail(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/check-email`, { email });
  }

  // Update password
  updatePassword(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/update-password`, { email, password });
  }

  // Upload profile photo
  uploadProfilePhoto(userId: string, formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/profile/photo/${userId}`, formData);
  }

  // Get profile photo
  getProfilePhoto(userId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/profile/photo/${userId}`, { responseType: 'blob' });
  }

  // Remove profile photo
  removeProfilePhoto(userId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/profile/photo/${userId}`);
  }
}