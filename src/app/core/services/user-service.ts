import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { TokenService } from './token-service';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { EditProfileRequest, EditProfileResponse, GetUserResponse } from '../models/user-models';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);
  private tokenService = inject(TokenService);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;

  getUser(): Observable<GetUserResponse> {
    return this.http.get<GetUserResponse>(`${this.baseUrl}/users/me`, {
      headers: {
        accept: 'text/plain',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }

  editProfile(data: EditProfileRequest): Observable<EditProfileResponse> {
    return this.http.put<EditProfileResponse>(`${this.baseUrl}/users`, data, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        'Content-Type': 'application/json',
      },
    });
  }

  changePassword(currentPassword: string, newPassword: string): Observable<EditProfileResponse> {
    return this.http.put<EditProfileResponse>(
      `${this.baseUrl}/users/change-password`,
      {
        currentPassword,
        newPassword,
      },
      {
        headers: {
          accept: '*/*',
          'X-STEP-KEY': this.stepKey,
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
          'Content-Type': 'application/json',
        },
      },
    );
  }
  deleteProfile(): Observable<EditProfileResponse> {
    return this.http.delete<EditProfileResponse>(`${this.baseUrl}/users/delete-profile`, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }
}
