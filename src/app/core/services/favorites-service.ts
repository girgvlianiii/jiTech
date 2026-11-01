import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductPagination } from '../models/product-model';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;

  getFavorites(page: number): Observable<ProductPagination> {
    return this.http.get<ProductPagination>(`${this.baseUrl}/favorites?Take=8&Page=${page}`, {
      headers: {
        accept: 'text/plain',
        'X-STEP-KEY': this.stepKey,
      },
    });
  }

  addToFavorites(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/favorites/${id}`, null, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
      },
    });
  }

  deleteFavorite(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/favorites/${id}`, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
      },
    });
  }
}
