import { Component, inject, OnInit, signal } from '@angular/core';
import { FavoriteService } from '../../core/services/favorite-service';
import { FavoriteResponse } from '../../core/models/favorite-models';
import { ProductModel } from '../../core/models/product-model';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-favorites',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss',
})
export class Favorites implements OnInit {
  private favoriteService = inject(FavoriteService);

  favorites = signal<FavoriteResponse | null>(null);
  isLoading = signal<boolean>(false);
  hasError = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  currentPage = signal<number>(1);
  hasMore = signal<boolean>(false);
  totalPages = signal<number>(0);
  deletingFavoriteId = signal<number | null>(null);
  deleteError = signal<string | null>(null);

  getFavorites(): void {
    this.isLoading.set(true);
    this.hasError.set(false);
    this.errorMessage.set(null);

    this.favoriteService.getFavorites(this.currentPage()).subscribe({
      next: (res) => {
        this.favorites.set(res);
        this.totalPages.set(res.data.totalPages);
        this.hasMore.set(res.data.hasMore);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.hasError.set(true);
        this.isLoading.set(false);
        this.errorMessage.set("We couldn't load your favorites. Please try again.");
        console.error('Fetching favorites failed:', err);
      },
    });
  }

  deleteFavorite(productId: number): void {
    if (this.deletingFavoriteId() !== null) return;

    this.deletingFavoriteId.set(productId);
    this.deleteError.set(null);

    this.favoriteService.deleteFavorite(productId).subscribe({
      next: () => {
        const current = this.favorites();
        if (!current) return;

        const remainingItems = current.data.items.filter((product) => product.id !== productId);

        this.favorites.set({
          ...current,
          data: {
            ...current.data,
            items: remainingItems,
            totalCount: Math.max(0, current.data.totalCount - 1),
          },
        });

        this.deletingFavoriteId.set(null);

        if (remainingItems.length === 0 && this.currentPage() > 1) {
          this.currentPage.update((page) => page - 1);
          this.getFavorites();
        }
      },
      error: (err) => {
        console.error('Removing favorite failed:', err);
        this.deletingFavoriteId.set(null);
        this.deleteError.set("Couldn't remove this product from favorites.");
      },
    });
  }

  previousPage(): void {
    if (this.currentPage() <= 1 || this.isLoading()) return;

    this.currentPage.update((page) => page - 1);
    this.getFavorites();
  }

  nextPage(): void {
    if (!this.hasMore() || this.isLoading()) return;

    this.currentPage.update((page) => page + 1);
    this.getFavorites();
  }

  ngOnInit(): void {
    this.getFavorites();
  }
}
