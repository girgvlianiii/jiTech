import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductPagination } from '../models/product-model';
import { environment } from '../../../environments/environment.development';
import { AuthService } from './auth-service';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      accept: '*/*',
      'X-STEP-KEY': this.stepKey,
      Authorization: `Bearer ${this.authService.getAccessToken()}`,
    });
  }

  getFavorites(page: number): Observable<ProductPagination> {
    return this.http.get<ProductPagination>(`${this.baseUrl}/favorites?Take=8&Page=${page}`, {
      headers: this.getHeaders(),
    });
  }

  addToFavorites(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/favorites/${id}`, null, {
      headers: this.getHeaders(),
    });
  }

  deleteFavorite(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/favorites/${id}`, {
      headers: this.getHeaders(),
    });
  }
}
