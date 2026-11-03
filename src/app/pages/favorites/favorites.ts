import { Component, OnInit, inject, signal } from '@angular/core';
import { FavoritesService } from '../../core/services/favorites-service';
import { ProductModel } from '../../core/models/product-model';
import { AuthService } from '../../core/services/auth-service';

@Component({
  selector: 'app-favorites',
  imports: [],
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss',
})
export class Favorites implements OnInit {
  private favoritesService = inject(FavoritesService);
  private authService = inject(AuthService);

  favoriteProducts = signal<ProductModel[]>([]);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  currentPage = signal<number>(1);
  totalPages = signal<number>(0);
  hasMore = signal<boolean>(false);

  getFavorites(page: number) {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.favoritesService.getFavorites(page).subscribe({
      next: (res) => {
        this.favoriteProducts.set(res.items);
        this.currentPage.set(res.currentPage);
        this.totalPages.set(res.totalPages);
        this.hasMore.set(res.hasMore);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.log('Failed getting favorite products :( ' + err.message);
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  ngOnInit(): void {
    this.getFavorites(1);
  }
}
