import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Categories } from './categories/categories';
import { Products } from './products/products';

@Component({
  selector: 'app-shop',
  imports: [Categories, Products],
  templateUrl: './shop.html',
  styleUrl: './shop.scss',
})
export class Shop {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  selectedCategoryId = signal<number | null>(null);
  searchTerm = signal<string>('');

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const search = params.get('search') ?? '';

      this.searchTerm.set(search);

      if (search) {
        this.selectedCategoryId.set(null);
      }
    });
  }

  onCategorySelected(id: number | null): void {
    this.selectedCategoryId.set(id);
    this.searchTerm.set('');

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { search: null },
      queryParamsHandling: 'merge',
    });
  }
}