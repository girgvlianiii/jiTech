import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import {
  AddToFavoriteResponse,
  DeleteFavoriteResponse,
  FavoriteResponse,
} from '../models/favorite-models';
import { TokenService } from './token-service';

@Injectable({
  providedIn: 'root',
})
export class FavoriteService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;
  private tokenService = inject(TokenService);

  getFavorites(page: number): Observable<FavoriteResponse> {
    const params = new HttpParams().set('Take', 8).set('Page', page);

    return this.http.get<FavoriteResponse>(`${this.baseUrl}/favorites`, {
      headers: {
        accept: 'text/plain',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
      params,
    });
  }

  addToFavorites(productId: number): Observable<AddToFavoriteResponse> {
    return this.http.post<AddToFavoriteResponse>(`${this.baseUrl}/favorites/${productId}`, null, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }

  deleteFavorite(productId: number): Observable<DeleteFavoriteResponse> {
    return this.http.delete<DeleteFavoriteResponse>(`${this.baseUrl}/favorites/${productId}`, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }
}
