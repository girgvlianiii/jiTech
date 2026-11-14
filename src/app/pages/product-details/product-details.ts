import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product-service';
import { ProductDetailsModel } from '../../core/models/product-model';
import { CurrencyPipe, DecimalPipe, KeyValuePipe } from '@angular/common';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, CurrencyPipe, KeyValuePipe, DecimalPipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  hasError = signal<boolean>(false);
  product = signal<ProductDetailsModel | undefined>(undefined);
  isLoading = signal<boolean>(true);
  selectedImage = signal<string | undefined>(undefined);

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.isLoading.set(true);
      this.hasError.set(false);
      this.product.set(undefined);
      const id = Number(params['id']);

      if (!Number.isInteger(id) || id <= 0) {
        this.hasError.set(true);
        this.isLoading.set(false);
        return;
      }

      this.productService.getProductById(id).subscribe({
        next: (res) => {
          this.product.set(res.data);
          this.isLoading.set(false);
          this.selectedImage.set(res.data.imageUrl);
          console.log(this.product());
          
        },
        error: (err) => {
          console.log('Failed getting the product :( ' + err.message);
          this.hasError.set(true);
          this.isLoading.set(false);
        },
      });
    });
  }
}
