import { Component, inject, input, signal, effect } from '@angular/core';
import { ProductService } from '../../../core/services/product-service';
import { ProductModel } from '../../../core/models/product-model';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-products',
  imports: [DecimalPipe],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class Products {
  private productService = inject(ProductService);
  private router = inject(Router);

  categoryId = input<number | null>(null);

  products = signal<ProductModel[]>([]);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  hasMore = signal<boolean>(false);
  currentPage = signal<number>(1);
  totalPages = signal<number>(1);

  constructor() {
    effect(() => {
      this.categoryId();
      this.currentPage.set(1);
      this.loadProducts(1);
    });
  }

  loadProducts(page: number = 1): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    const categoryId = this.categoryId();

    const request =
      categoryId === null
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
        console.log('Products render failed :( ' + err.message);
        this.isLoading.set(false);
        this.hasError.set(true);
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