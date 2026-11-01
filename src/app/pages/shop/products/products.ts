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

  getEveryProduct() {
    this.productService.getEveryProduct(1).subscribe({
      next: (res) => {
        this.products.set(res.data.items);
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
    this.router.navigate(['/product-details', id])
  }

  ngOnInit(): void {
    this.getEveryProduct();
  }
}
