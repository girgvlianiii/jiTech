import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TokenService } from '../../core/services/token-service';
import { CartService } from '../../core/services/cart-service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header implements OnInit {
  private tokenService = inject(TokenService);
  private cartService = inject(CartService);
  private router = inject(Router);

  isAuthenticated = this.tokenService.isAuthenticated;
  cartCount = signal<number>(0);
  isMenuOpen = false;

  onSearch(query: string): void {
    const search = query.trim();

    this.router.navigate(['/shop'], {
      queryParams: search ? { search } : {},
    });
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  ngOnInit(): void {
    this.cartService.getCart(1).subscribe({
      next: (res) => {
        this.cartCount.set(res.data.items.reduce((total, item) => total + item.quantity, 0));
      },
      error: (err) => console.error('Failed to load cart count:', err),
    });
  }
}
