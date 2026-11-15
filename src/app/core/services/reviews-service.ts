import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { PostReviewResponse, ReviewResponse } from '../models/review-models';
import { TokenService } from './token-service';

@Injectable({
  providedIn: 'root',
})
export class ReviewsService {
  private http = inject(HttpClient);
  private tokenService = inject(TokenService);
  private readonly baseUrl = environment.baseApiUrl;
  private readonly stepKey = environment.stepKey;

  getReviews(productId: number, page: number = 1, take: number = 8): Observable<ReviewResponse> {
    return this.http.get<ReviewResponse>(
      `${this.baseUrl}/reviews/${productId}?Take=${take}&Page=${page}`,
      {
        headers: {
          accept: 'application/json',
          'X-STEP-KEY': this.stepKey,
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        },
      },
    );
  }
  postReview(productId: number, rate: number): Observable<PostReviewResponse> {
    return this.http.post<PostReviewResponse>(
      `${this.baseUrl}/reviews`,
      { productId, rate },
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

  editReview(reviewId: number, rate: number): Observable<PostReviewResponse> {
    return this.http.put<PostReviewResponse>(`${this.baseUrl}/reviews`,
      {
        reviewId,
        rate
      },
      {
        headers: {
          accept: '*/*',
          'X-STEP-KEY': this.stepKey,
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
          'Content-Type': 'application/json',
        },
      }
    )
  }

  deleteReview(productId: number): Observable<PostReviewResponse> {
    return this.http.delete<PostReviewResponse>(`${this.baseUrl}/reviews/${productId}`,
      {
        headers: {
          accept: '*/*',
          'X-STEP-KEY': this.stepKey,
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        }
      }
    )
  }
}