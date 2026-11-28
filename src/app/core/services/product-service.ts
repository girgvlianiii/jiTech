import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ProductResponse,
  ProductDetailsResponse,
  ProductFilterParams,
} from '../models/product-model';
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

  filterProducts(filters: ProductFilterParams): Observable<ProductResponse> {
    let params = new HttpParams().set('Take', filters.take).set('Page', filters.page);

    if (filters.search) {
      params = params.set('Search', filters.search);
    }

    if (filters.brand) {
      params = params.set('Brand', filters.brand);
    }

    if (filters.inStock !== undefined) {
      params = params.set('InStock', filters.inStock);
    }

    if (filters.sortBy) {
      params = params.set('SortBy', filters.sortBy);
    }

    if (filters.categoryId !== undefined && filters.categoryId !== null) {
      params = params.set('CategoryId', filters.categoryId);
    }

    if (filters.minRating !== undefined) {
      params = params.set('MinRating', filters.minRating);
    }

    if (filters.minPrice !== undefined) {
      params = params.set('MinPrice', filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      params = params.set('MaxPrice', filters.maxPrice);
    }

    if (filters.sortDescending !== undefined) {
      params = params.set('SortDescending', filters.sortDescending);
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
