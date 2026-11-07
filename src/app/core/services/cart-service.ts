import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { CartResponse } from '../models/cart-models';
import { TokenService } from './token-service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private tokenService = inject(TokenService);
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;

  getCart(page: number): Observable<CartResponse> {
    const params = new HttpParams().set('Take', 8).set('Page', page);
    return this.http.get<CartResponse>(`${this.baseUrl}/cart`, {
      headers: {
        accept: 'text/plain',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
      params,
    });
  }
}
