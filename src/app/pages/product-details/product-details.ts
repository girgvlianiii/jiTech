
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  KeyValuePipe,
} from '@angular/common';

import { ProductService } from '../../core/services/product-service';
import { ReviewsService } from '../../core/services/reviews-service';

import { ProductDetailsModel } from '../../core/models/product-model';
import { Review } from '../../core/models/review-models';

@Component({
  selector: 'app-product-details',
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    KeyValuePipe,
  ],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private reviewsService = inject(ReviewsService);

  // Product
  product = signal<ProductDetailsModel | undefined>(undefined);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  selectedImage = signal<string | undefined>(undefined);

  // Reviews
  reviews = signal<Review[]>([]);
  reviewsLoading = signal<boolean>(false);
  reviewsError = signal<boolean>(false);

  currentPage = signal<number>(1);
  hasMoreReviews = signal<boolean>(false);
  totalReviews = signal<number>(0);

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = Number(params['id']);

      // Reset product state
      this.isLoading.set(true);
      this.hasError.set(false);
      this.product.set(undefined);
      this.selectedImage.set(undefined);

      // Reset reviews state
      this.reviews.set([]);
      this.currentPage.set(1);
      this.hasMoreReviews.set(false);
      this.totalReviews.set(0);
      this.reviewsError.set(false);

      if (!Number.isInteger(id) || id <= 0) {
        this.hasError.set(true);
        this.isLoading.set(false);
        return;
      }

      this.productService.getProductById(id).subscribe({
        next: (res) => {
          this.product.set(res.data);
          this.selectedImage.set(res.data.imageUrl);
          this.isLoading.set(false);

          this.loadReviews(id);
        },
        error: (err) => {
          console.error('Failed getting product:', err);
          this.hasError.set(true);
          this.isLoading.set(false);
        },
      });
    });
  }

  // Reviews
  loadReviews(productId: number, loadMore: boolean = false): void {
    if (this.reviewsLoading()) return;

    const page = loadMore ? this.currentPage() + 1 : 1;

    this.reviewsLoading.set(true);
    this.reviewsError.set(false);

    this.reviewsService.getReviews(productId, page).subscribe({
      next: (res) => {
        const newReviews = res.data.items;

        this.reviews.update((current) =>
          loadMore ? [...current, ...newReviews] : newReviews
        );

        this.currentPage.set(res.data.currentPage);
        this.hasMoreReviews.set(res.data.hasMore);
        this.totalReviews.set(res.data.totalCount);

        this.reviewsLoading.set(false);
      },
      error: (err) => {
        console.error('Failed getting reviews:', err);
        this.reviewsError.set(true);
        this.reviewsLoading.set(false);
      },
    });
  }

  loadMoreReviews(): void {
    const productId = this.product()?.id;

    if (productId) {
      this.loadReviews(productId, true);
    }
  }

  // Reviewer Helpers
  getReviewerName(review: Review): string {
    const firstName = review.user.firstName ?? '';
    const lastName = review.user.lastName ?? '';

    return `${firstName} ${lastName}`.trim() || 'Anonymous';
  }

  getReviewerInitials(review: Review): string {
    const first = review.user.firstName?.charAt(0) ?? '';
    const last = review.user.lastName?.charAt(0) ?? '';

    return (first + last).toUpperCase() || 'A';
  }
}
