import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductResponse, ProductDetailsResponse } from '../models/product-model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;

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

  filterProducts(categoryId: number | null, page: number): Observable<ProductResponse> {
    let params = new HttpParams();
    params = params.set('Take', 12);
    params = params.set('Page', page);
    if (categoryId !== null) {
      params = params.set('CategoryId', categoryId);
    }

    return this.http.get<ProductResponse>(`${this.baseUrl}/products/filter`, {
      params,
      headers: {
        accept: 'text/plain',
        'X-STEP-KEY': this.stepKey,
      },
    });
  }
  searchProducts(query: string, page: number): Observable<ProductResponse> {
    const params = new HttpParams().set('query', query).set('take', 12).set('page', page);

    return this.http.get<ProductResponse>(`${this.baseUrl}/products/search`, {
      params,
      headers: {
        accept: 'text/plain',
        'X-STEP-KEY': this.stepKey,
      },
    });
  }
}
