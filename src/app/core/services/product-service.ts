import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductResponse, ProductDetailsResponse } from '../models/product-model';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey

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
