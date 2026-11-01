import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { RegisterModel, RegisterResponse } from '../models/register-model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;

  registerUser(user: RegisterModel): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.baseUrl}/auth/register`, user, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        'Content-Type': 'application/json',
      },
    });
  }
}
