
import { Component, inject, input, signal, effect, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { ProductService } from '../../../core/services/product-service';
import { ProductModel } from '../../../core/models/product-model';
import { CartService } from '../../../core/services/cart-service';
import { FavoriteService } from '../../../core/services/favorite-service';

interface ProductFilters {
  brand: string;
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  inStock: boolean;
}

@Component({
  selector: 'app-products',
  imports: [DecimalPipe],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class Products implements OnDestroy {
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

  // Filter panel
  filtersOpen = signal<boolean>(false);

  // Filter input values
  brandFilter = signal<string>('');
  minPrice = signal<number | null>(null);
  maxPrice = signal<number | null>(null);
  minRating = signal<number | null>(null);
  inStockOnly = signal<boolean>(false);

  // Applied filters
  private appliedFilters = signal<ProductFilters>({
    brand: '',
    minPrice: null,
    maxPrice: null,
    minRating: null,
    inStock: false,
  });

  // Sorting
  sortBy = signal<string>('');
  sortDescending = signal<boolean>(false);

  notifications = signal<
    {
      id: number;
      message: string;
      type: 'success' | 'error';
    }[]
  >([]);

  private toastId = 0;
  private productsRequest?: Subscription;

  constructor() {
    effect(() => {
      this.categoryId();
      this.searchTerm();

      this.currentPage.set(1);
      this.loadProducts(1);
    });
  }

  ngOnDestroy(): void {
    this.productsRequest?.unsubscribe();
  }

  // =========================
  // PRODUCT LOADING
  // =========================

  loadProducts(page: number = 1): void {
    this.productsRequest?.unsubscribe();

    this.isLoading.set(true);
    this.hasError.set(false);

    const filters = this.appliedFilters();

    this.productsRequest = this.productService
      .filterProducts({
        search: this.searchTerm().trim() || undefined,
        brand: filters.brand || undefined,
        inStock: filters.inStock ? true : undefined,
        sortBy: this.sortBy() || undefined,
        categoryId: this.categoryId() ?? undefined,
        minRating: filters.minRating ?? undefined,
        minPrice: filters.minPrice ?? undefined,
        maxPrice: filters.maxPrice ?? undefined,
        sortDescending: this.sortDescending(),
        take: 12,
        page,
      })
      .subscribe({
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


  toggleFilters(): void {
    this.filtersOpen.update((open) => !open);
  }

  onBrandChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.brandFilter.set(value);
  }

  onMinPriceChange(event: Event): void {
    this.minPrice.set(this.parsePrice(event));
  }

  onMaxPriceChange(event: Event): void {
    this.maxPrice.set(this.parsePrice(event));
  }

  onRatingChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.minRating.set(value === '' ? null : Number(value));
  }

  onStockChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.inStockOnly.set(checked);
  }

  private parsePrice(event: Event): number | null {
    const value = (event.target as HTMLInputElement).value;

    if (value === '') return null;

    const parsed = Number(value);

    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  }

  applyFilters(): void {
    const min = this.minPrice();
    const max = this.maxPrice();

    if (min !== null && max !== null && min > max) {
      this.showNotification(
        'Minimum price cannot be greater than maximum price.',
        'error',
      );
      return;
    }

    this.appliedFilters.set({
      brand: this.brandFilter().trim(),
      minPrice: min,
      maxPrice: max,
      minRating: this.minRating(),
      inStock: this.inStockOnly(),
    });

    this.currentPage.set(1);
    this.loadProducts(1);
    this.filtersOpen.set(false);
  }

  clearFilters(): void {
    this.brandFilter.set('');
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.minRating.set(null);
    this.inStockOnly.set(false);

    this.appliedFilters.set({
      brand: '',
      minPrice: null,
      maxPrice: null,
      minRating: null,
      inStock: false,
    });

    this.currentPage.set(1);
    this.loadProducts(1);
  }

  activeFilterCount(): number {
    const filters = this.appliedFilters();

    return [
      filters.brand !== '',
      filters.minPrice !== null,
      filters.maxPrice !== null,
      filters.minRating !== null,
      filters.inStock,
    ].filter(Boolean).length;
  }



  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;

    this.sortBy.set(value);
    this.currentPage.set(1);
    this.loadProducts(1);
  }


  showNotification(message: string, type: 'success' | 'error'): void {
    const id = ++this.toastId;

    this.notifications.update((toasts) => [
      ...toasts,
      { id, message, type },
    ]);

    setTimeout(() => {
      this.notifications.update((toasts) =>
        toasts.filter((toast) => toast.id !== id),
      );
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
            item.id === product.id
              ? { ...item, isFavorite: !item.isFavorite }
              : item,
          ),
        );

        this.togglingFavoriteId.set(null);

        this.showNotification(
          product.isFavorite
            ? 'Removed from favorites!'
            : 'Added to favorites!',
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

  // =========================
  // PAGINATION
  // =========================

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
