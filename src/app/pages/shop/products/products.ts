import { Component, inject, OnInit, signal } from '@angular/core';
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
export class Products implements OnInit {
  private productService = inject(ProductService);

  products = signal<ProductModel[]>([]);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  hasMore = signal<boolean>(false);
  currentPage = signal<number>(1);
  totalPages = signal<number>(1);

  getEveryProduct(page: number = 1) {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.productService.getEveryProduct(page).subscribe({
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

  private router = inject(Router);

  goToProduct(id: number): void {
    this.router.navigate(['/product-details', id]);
  }

  previousPage(): void {
    if (this.currentPage() > 1 && !this.isLoading()) {
      this.getEveryProduct(this.currentPage() - 1);
    }
  }
  nextPage(): void {
    if (this.hasMore() && !this.isLoading()) {
      this.getEveryProduct(this.currentPage() + 1);
    }
  }

  ngOnInit(): void {
    this.getEveryProduct();
  }
}
