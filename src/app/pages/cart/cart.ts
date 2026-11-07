import { Component, inject, OnInit, signal } from '@angular/core';
import { CartService } from '../../core/services/cart-service';
import { CartResponse } from '../../core/models/cart-models';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart implements OnInit {
  private cartService = inject(CartService);

  cart = signal<CartResponse | null>(null);
  isLoading = signal<boolean>(false);
  hasError = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  currentPage = signal<number>(1);
  hasMore = signal<boolean>(false);
  totalPages = signal<number>(0);

  getCart(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.hasError.set(false);

    this.cartService.getCart(this.currentPage()).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.hasError.set(false);
        this.cart.set(res);
        this.totalPages.set(res.data.totalPages);
        this.hasMore.set(res.data.hasMore);
      },
      error: (err) => {
        this.hasError.set(true);
        this.isLoading.set(false);
        this.errorMessage.set("We couldn't load your cart. Please try again.");
        console.error('Fetching cart failed :( ' + err.message);
      },
    });
  }

  previousPage(): void {
    if (this.currentPage() <= 1) return;

    this.currentPage.update((page) => page - 1);
    this.getCart();
  }

  nextPage(): void {
    if (!this.hasMore()) return;

    this.currentPage.update((page) => page + 1);
    this.getCart();
  }

  getSubtotal(): number {
    return this.cart()?.data.items.reduce((total, item) => total + item.totalPrice, 0) ?? 0;
  }

  ngOnInit(): void {
    this.getCart();
  }
}
