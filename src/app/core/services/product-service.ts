import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductResponse, ProductDetailsResponse } from '../models/product-model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private baseUrl = 'https://shopapi.stepacademy.ge/api';
  private stepKey = '3b074d9e-7eb6-48cb-9656-726466b9ac70';

  getEveryProduct(page: number): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.baseUrl}/products?Take=12&Page=${page}`, {
      headers: {
        accept: 'text/plain',
        'X-STEP-KEY': this.stepKey,
      },
    });
  }

  getProductById(id: number): Observable<ProductDetailsResponse> {
    return this.http.get<ProductDetailsResponse>(`${this.baseUrl}/products/${id}`, {
      headers: {
        accept: 'text/plain',
        'X-STEP-KEY': this.stepKey,
      },
    });
  }
}
