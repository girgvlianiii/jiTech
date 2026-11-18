import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../core/services/user-service';
import { TokenService } from '../../../core/services/token-service';
import { ThemeService } from '../../../core/services/theme-service';

@Component({
  selector: 'app--settings',
  imports: [],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  private userService = inject(UserService);
  private tokenService = inject(TokenService);
  private router = inject(Router);
  themeService = inject(ThemeService);

  showConfirmation = signal(false);
  isDeleting = signal(false);
  errorMessage = signal<string | null>(null);

  showLogoutConfirmation = signal(false);

  // Delete Account
  openConfirmation(): void {
    this.errorMessage.set(null);
    this.showConfirmation.set(true);
  }

  closeConfirmation(): void {
    if (this.isDeleting()) return;

    this.showConfirmation.set(false);
    this.errorMessage.set(null);
  }

  deleteAccount(): void {
    if (this.isDeleting()) return;

    this.isDeleting.set(true);
    this.errorMessage.set(null);

    this.userService.deleteProfile().subscribe({
      next: () => {
        this.tokenService.clearTokens();
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Failed to delete account:', error);

        this.isDeleting.set(false);
        this.errorMessage.set('Failed to delete your account. Please try again.');
      },
    });
  }

  // Log Out
  openLogoutConfirmation(): void {
    this.showLogoutConfirmation.set(true);
  }

  closeLogoutConfirmation(): void {
    this.showLogoutConfirmation.set(false);
  }

  logout(): void {
    this.tokenService.clearTokens();
    this.router.navigate(['/']);
  }
}
