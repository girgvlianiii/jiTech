import { Injectable, inject } from '@angular/core';
import {
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResendCodeResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
} from '../models/auth-models';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;

  registerUser(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.baseUrl}/auth/register`, data, {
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

  resendCode(email: string): Observable<ResendCodeResponse> {
    return this.http.post<ResendCodeResponse>(
      `${this.baseUrl}/auth/resend-email-verification/${email}`,
      null,
      {
        headers: {
          accept: '*/*',
          'X-STEP-KEY': this.stepKey,
        },
      },
    );
  }

  loginUser(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, data, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        'Content-Type': 'application/json',
      },
    });
  }

  forgotPassword(email: string): Observable<ForgotPasswordResponse> {
    return this.http.post<ForgotPasswordResponse>(
      `${this.baseUrl}/auth/forget-password/${email}`,
      null,
      {
        headers: {
          accept: '*/*',
          'X-STEP-KEY': this.stepKey,
        },
      },
    );
  }
}
