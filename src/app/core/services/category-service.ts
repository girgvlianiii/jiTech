import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CategoriesResponse } from '../models/category-model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private http = inject(HttpClient);
  private baseUrl = 'https://shopapi.stepacademy.ge/api';
  private stepKey = '3b074d9e-7eb6-48cb-9656-726466b9ac70'

  getCategories(): Observable<CategoriesResponse> {
    return this.http.get<CategoriesResponse>(`${this.baseUrl}/categories`,
      {
        headers: {
          accept: "*/*",
          "X-STEP-KEY": `${this.stepKey}`
        }
      }
    );
  }
}
