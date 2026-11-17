import { Component, inject, input, signal, effect } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';

import { ProductService } from '../../../core/services/product-service';
import { ProductModel } from '../../../core/models/product-model';
import { CartService } from '../../../core/services/cart-service';
import { FavoriteService } from '../../../core/services/favorite-service';

@Component({
  selector: 'app-products',
  imports: [DecimalPipe],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class Products {
  private productService = inject(ProductService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private favoriteService = inject(FavoriteService);

  categoryId = input<number | null>(null);
  searchTerm = input<string>('');

  products = signal<ProductModel[]>([]);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  hasMore = signal<boolean>(false);
  currentPage = signal<number>(1);
  totalPages = signal<number>(1);
  addingToCartId = signal<number | null>(null);
  togglingFavoriteId = signal<number | null>(null);

  notifications = signal<
    {
      id: number;
      message: string;
      type: 'success' | 'error';
    }[]
  >([]);

  private toastId = 0;

  constructor() {
    effect(() => {
      this.categoryId();
      this.searchTerm();

      this.currentPage.set(1);
      this.loadProducts(1);
    });
  }

  loadProducts(page: number = 1): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    const search = this.searchTerm().trim();
    const categoryId = this.categoryId();

    const request = search
      ? this.productService.searchProducts(search, page)
      : categoryId === null
        ? this.productService.getEveryProduct(page)
        : this.productService.filterProducts(categoryId, page);

    request.subscribe({
      next: (res) => {
        this.products.set(res.data.items);
        this.currentPage.set(res.data.currentPage);
        this.totalPages.set(res.data.totalPages);
        this.hasMore.set(res.data.hasMore);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Products render failed:', err);
        this.isLoading.set(false);
        this.hasError.set(true);
      },
    });
  }

  showNotification(message: string, type: 'success' | 'error'): void {
    const id = ++this.toastId;

    this.notifications.update((toasts) => [...toasts, { id, message, type }]);

    setTimeout(() => {
      this.notifications.update((toasts) => toasts.filter((toast) => toast.id !== id));
    }, 3000);
  }

  addToCart(productId: number): void {
    this.addingToCartId.set(productId);

    this.cartService.postProduct(productId, 1).subscribe({
      next: () => {
        this.addingToCartId.set(null);
        this.showNotification('Product added to cart!', 'success');
      },
      error: () => {
        this.addingToCartId.set(null);
        this.showNotification("Couldn't add product to cart.", 'error');
      },
    });
  }

  toggleFavorite(product: ProductModel): void {
    if (this.togglingFavoriteId() === product.id) return;

    this.togglingFavoriteId.set(product.id);

    const request = product.isFavorite
      ? this.favoriteService.deleteFavorite(product.id)
      : this.favoriteService.addToFavorites(product.id);

    request.subscribe({
      next: () => {
        this.products.update((products) =>
          products.map((item) =>
            item.id === product.id ? { ...item, isFavorite: !item.isFavorite } : item,
          ),
        );

        this.togglingFavoriteId.set(null);

        this.showNotification(
          product.isFavorite ? 'Removed from favorites!' : 'Added to favorites!',
          'success',
        );
      },
      error: (err) => {
        console.error('Favorite update failed:', err);
        this.togglingFavoriteId.set(null);
        this.showNotification("Couldn't update favorites.", 'error');
      },
    });
  }

  goToProduct(id: number): void {
    this.router.navigate(['/product-details', id]);
  }

  previousPage(): void {
    if (this.currentPage() > 1 && !this.isLoading()) {
      this.loadProducts(this.currentPage() - 1);
    }
  }

  nextPage(): void {
    if (this.hasMore() && !this.isLoading()) {
      this.loadProducts(this.currentPage() + 1);
    }
  }
}
