import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CategoriesResponse } from '../models/category-model';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey

  getCategories(): Observable<CategoriesResponse> {
    return this.http.get<CategoriesResponse>(`${this.baseUrl}/categories`,
      {
        headers: {
          accept: "*/*",
          "X-STEP-KEY": this.stepKey
        }
      }
    );
  }
}
