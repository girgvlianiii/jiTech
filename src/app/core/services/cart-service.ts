import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { AddToCartResponse, CartResponse, CheckoutResponse } from '../models/cart-models';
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

  postProduct(productId: number, quantity: number): Observable<AddToCartResponse> {
    return this.http.post<AddToCartResponse>(
      `${this.baseUrl}/cart/add-to-cart`,
      {
        productId,
        quantity,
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

  putProduct(itemId: number, quantity: number): Observable<AddToCartResponse> {
    return this.http.put<AddToCartResponse>(
      `${this.baseUrl}/cart/edit-quantity`,
      {
        itemId,
        quantity,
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

  removeProduct(itemId: number): Observable<AddToCartResponse> {
    return this.http.delete<AddToCartResponse>(`${this.baseUrl}/cart/remove-from-cart/${itemId}`, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }

  checkout(): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${this.baseUrl}/users/checkout`, null, {
      headers: {
        accept: '*/*',
        'X-STEP-KEY': this.stepKey,
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }
}
