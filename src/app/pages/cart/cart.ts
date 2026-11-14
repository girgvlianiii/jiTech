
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

  // Checkout
  isCheckingOut = signal<boolean>(false);
  checkoutSuccess = signal<string | null>(null);
  checkoutError = signal<string | null>(null);

  getCart(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.hasError.set(false);

    this.cartService.getCart(this.currentPage()).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.cart.set(res);
        this.totalPages.set(res.data.totalPages);
        this.hasMore.set(res.data.hasMore);
      },
      error: (err) => {
        this.hasError.set(true);
        this.isLoading.set(false);
        this.errorMessage.set("We couldn't load your cart. Please try again.");
        console.error('Fetching cart failed:', err);
      },
    });
  }

  updateQuantity(itemId: number, quantity: number): void {
    this.cartService.putProduct(itemId, quantity).subscribe({
      next: () => {
        this.cart.update((cart) => {
          if (!cart) return null;

          return {
            ...cart,
            data: {
              ...cart.data,
              items: cart.data.items.map((item) =>
                item.id === itemId
                  ? {
                      ...item,
                      quantity,
                      totalPrice: item.price * quantity,
                    }
                  : item,
              ),
            },
          };
        });
      },
      error: (err) => {
        console.error('Failed to update quantity:', err);
      },
    });
  }

  removeItem(itemId: number): void {
    this.cartService.removeProduct(itemId).subscribe({
      next: () => {
        this.cart.update((cart) => {
          if (!cart) return null;

          return {
            ...cart,
            data: {
              ...cart.data,
              items: cart.data.items.filter((item) => item.id !== itemId),
              totalCount: cart.data.totalCount - 1,
            },
          };
        });
      },
      error: (err) => {
        console.error('Failed to remove item:', err);
      },
    });
  }

  checkout(): void {
    if (this.isCheckingOut() || !this.cart()?.data?.items?.length) return;

    this.isCheckingOut.set(true);
    this.checkoutSuccess.set(null);
    this.checkoutError.set(null);

    this.cartService.checkout().subscribe({
      next: (res) => {
        this.checkoutSuccess.set(
          `${res.message}. ${res.itemCount} items checked out successfully.`,
        );

        this.isCheckingOut.set(false);

        this.currentPage.set(1);
        this.getCart();
      },
      error: (err) => {
        console.error('Checkout failed:', err);

        this.checkoutError.set(
          'Checkout failed. Please try again.',
        );

        this.isCheckingOut.set(false);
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
    return (
      this.cart()?.data.items.reduce(
        (total, item) => total + item.totalPrice,
        0,
      ) ?? 0
    );
  }

  ngOnInit(): void {
    this.getCart();
  }
}