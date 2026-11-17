import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, DecimalPipe, KeyValuePipe } from '@angular/common';

import { TokenService } from '../../core/services/token-service';
import { ProductService } from '../../core/services/product-service';
import { ReviewsService } from '../../core/services/reviews-service';
import { CartService } from '../../core/services/cart-service';

import { ProductDetailsModel } from '../../core/models/product-model';
import { Review } from '../../core/models/review-models';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe, KeyValuePipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private reviewsService = inject(ReviewsService);
  private cartService = inject(CartService);

  readonly tokenService = inject(TokenService);

  // Product
  product = signal<ProductDetailsModel | undefined>(undefined);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  selectedImage = signal<string | undefined>(undefined);

  // Reviews
  reviews = signal<Review[]>([]);
  reviewsLoading = signal<boolean>(false);
  reviewsError = signal<boolean>(false);

  ratingOptions = [1, 2, 3, 4, 5];

  currentPage = signal<number>(1);
  hasMoreReviews = signal<boolean>(false);
  totalReviews = signal<number>(0);

  // Current User
  currentUserId = signal<number | null>(null);

  // Submit Rating
  selectedRating = signal<number>(0);
  isSubmittingReview = signal<boolean>(false);
  reviewActionError = signal<string | null>(null);
  reviewActionSuccess = signal<string | null>(null);

  // Edit Review
  editingReviewId = signal<number | null>(null);
  editingRating = signal<number>(0);
  updatingReviewId = signal<number | null>(null);

  // Delete Review
  confirmingDeleteId = signal<number | null>(null);
  deletingReviewId = signal<number | null>(null);

  // Edit/Delete Feedback
  reviewManagementError = signal<string | null>(null);

  // Add to cart
  isAddingToCart = signal<boolean>(false);
  cartMessage = signal<string | null>(null);
  cartError = signal<string | null>(null);

  ngOnInit(): void {
    this.currentUserId.set(this.getCurrentUserId());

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

      // Reset review actions
      this.selectedRating.set(0);
      this.editingReviewId.set(null);
      this.confirmingDeleteId.set(null);
      this.reviewActionError.set(null);
      this.reviewActionSuccess.set(null);
      this.reviewManagementError.set(null);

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

  // Read the current user's ID from the JWT
  private getCurrentUserId(): number | null {
    const token = this.tokenService.getAccessToken();

    if (!token) return null;

    try {
      const payload = token.split('.')[1];

      if (!payload) return null;

      const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/');

      const decodedPayload = atob(normalizedPayload);
      const claims = JSON.parse(decodedPayload);

      const userId =
        claims['nameid'] ??
        claims['sub'] ??
        claims['userId'] ??
        claims['user_id'] ??
        claims['id'] ??
        claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

      const parsedId = Number(userId);

      return Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;
    } catch (error) {
      console.error('Could not read user ID from token:', error);
      return null;
    }
  }

  // Check if a review belongs to the current user
  isOwnReview(review: Review): boolean {
    const userId = this.currentUserId();

    return userId !== null && review.user.id === userId;
  }

  // Submit Rating
  submitRating(): void {
    const productId = this.product()?.id;
    const rating = this.selectedRating();

    if (!productId || rating < 1 || rating > 5) return;
    if (this.isSubmittingReview()) return;

    this.isSubmittingReview.set(true);
    this.reviewActionError.set(null);
    this.reviewActionSuccess.set(null);

    this.reviewsService.postReview(productId, rating).subscribe({
      next: () => {
        this.reviewActionSuccess.set('Your rating was submitted successfully!');

        this.selectedRating.set(0);
        this.isSubmittingReview.set(false);

        this.currentPage.set(1);
        this.loadReviews(productId);
      },
      error: (err) => {
        console.error('Failed submitting review:', err);

        this.reviewActionError.set(
          err.error?.message || 'Could not submit your rating. Please try again.',
        );

        this.isSubmittingReview.set(false);
      },
    });
  }

  // Load Reviews
  loadReviews(productId: number, loadMore: boolean = false): void {
    if (this.reviewsLoading()) return;

    const page = loadMore ? this.currentPage() + 1 : 1;

    this.reviewsLoading.set(true);
    this.reviewsError.set(false);

    this.reviewsService.getReviews(productId, page).subscribe({
      next: (res) => {
        const newReviews = res.data.items;

        this.reviews.update((current) => (loadMore ? [...current, ...newReviews] : newReviews));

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

  // Start Editing
  startEdit(review: Review): void {
    this.reviewManagementError.set(null);
    this.confirmingDeleteId.set(null);

    this.editingReviewId.set(review.id);
    this.editingRating.set(review.rating);
  }

  // Cancel Editing
  cancelEdit(): void {
    this.editingReviewId.set(null);
    this.editingRating.set(0);
    this.reviewManagementError.set(null);
  }

  // Save Edited Review
  saveEditedReview(review: Review): void {
    const rating = this.editingRating();

    if (rating < 1 || rating > 5) return;
    if (this.updatingReviewId() !== null) return;

    this.updatingReviewId.set(review.id);
    this.reviewManagementError.set(null);

    this.reviewsService.editReview(review.id, rating).subscribe({
      next: () => {
        this.reviews.update((current) =>
          current.map((item) => (item.id === review.id ? { ...item, rating } : item)),
        );

        this.editingReviewId.set(null);
        this.editingRating.set(0);
        this.updatingReviewId.set(null);
      },
      error: (err) => {
        console.error('Failed editing review:', err);

        this.reviewManagementError.set(
          err.error?.message || 'Could not update your rating. Please try again.',
        );

        this.updatingReviewId.set(null);
      },
    });
  }

  // Request Delete Confirmation
  requestDelete(reviewId: number): void {
    this.reviewManagementError.set(null);
    this.editingReviewId.set(null);
    this.confirmingDeleteId.set(reviewId);
  }

  // Cancel Delete
  cancelDelete(): void {
    this.confirmingDeleteId.set(null);
    this.reviewManagementError.set(null);
  }

  // Confirm Delete
  confirmDelete(review: Review): void {
    if (this.deletingReviewId() !== null) return;

    this.deletingReviewId.set(review.id);
    this.reviewManagementError.set(null);

    // API expects the review ID, despite Swagger naming it productId
    this.reviewsService.deleteReview(review.id).subscribe({
      next: () => {
        this.reviews.update((current) => current.filter((item) => item.id !== review.id));

        this.totalReviews.update((total) => Math.max(0, total - 1));

        this.confirmingDeleteId.set(null);
        this.deletingReviewId.set(null);

        // Refresh the first page so pagination stays accurate
        const productId = this.product()?.id;

        if (productId) {
          this.currentPage.set(1);
          this.loadReviews(productId);
        }
      },
      error: (err) => {
        console.error('Failed deleting review:', err);

        this.reviewManagementError.set(
          err.error?.message || 'Could not delete your rating. Please try again.',
        );

        this.deletingReviewId.set(null);
      },
    });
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

  addToCart(): void {
    const product = this.product();

    if (!product || product.stock <= 0 || this.isAddingToCart()) return;

    if (!this.tokenService.isAuthenticated()) {
      this.cartError.set('Please sign in to add products to your cart.');
      return;
    }

    this.isAddingToCart.set(true);
    this.cartMessage.set(null);
    this.cartError.set(null);

    this.cartService.postProduct(product.id, 1).subscribe({
      next: () => {
        this.cartMessage.set('Added to cart successfully!');
        this.isAddingToCart.set(false);
      },
      error: (err) => {
        console.error('Failed adding product to cart:', err);

        this.cartError.set(err.error?.message || 'Could not add this product. Please try again.');

        this.isAddingToCart.set(false);
      },
    });
  }
}
