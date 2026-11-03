import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import {
  LoginRequest,
  RegisterModel,
  RegisterResponse,
  ResendCodeResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
} from '../models/register-model';
import { Observable } from 'rxjs';
import { email } from '@angular/forms/signals';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;
  private readonly ACCESS_TOKEN = 'accessToken';
  private readonly REFRESH_TOKEN = 'refreshToken';

  isLoggedIn = signal<boolean>(!!localStorage.getItem(this.ACCESS_TOKEN))

  saveTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(this.ACCESS_TOKEN, accessToken);
    localStorage.setItem(this.REFRESH_TOKEN, refreshToken);

    this.isLoggedIn.set(true)
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN);
  }

  clearTokens(): void {
    localStorage.removeItem(this.ACCESS_TOKEN);
    localStorage.removeItem(this.REFRESH_TOKEN);

    this.isLoggedIn.set(false)
  }

  registerUser(user: RegisterModel): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.baseUrl}/auth/register`, user, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        'Content-Type': 'application/json',
      },
    });
  }

  verifyEmail(data: VerifyEmailRequest): Observable<VerifyEmailResponse> {
    return this.http.put<VerifyEmailResponse>(`${this.baseUrl}/auth/verify-email`, data, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        'Content-Type': 'application/json',
      },
    });
  }

  resendVerificationCode(email: string): Observable<ResendCodeResponse> {
    return this.http.post<ResendCodeResponse>(
      `${this.baseUrl}/auth/resend-email-verification/${encodeURIComponent(email)}`,
      email,
      {
        headers: {
          accept: '*/*',
          'X-STEP-KEY': this.stepKey,
        },
      },
    );
  }

  loginUser(data: LoginRequest): Observable<VerifyEmailResponse> {
    return this.http.post<VerifyEmailResponse>(`${this.baseUrl}/auth/login`, data, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        'Content-Type': 'application/json',
      },
    });
  }
}
