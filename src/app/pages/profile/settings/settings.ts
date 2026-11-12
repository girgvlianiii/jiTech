import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../core/services/user-service';
import { TokenService } from '../../../core/services/token-service';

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

  showConfirmation = signal(false);
  isDeleting = signal(false);
  errorMessage = signal<string | null>(null);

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
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Failed to delete account:', error);

        this.isDeleting.set(false);
        this.errorMessage.set(
          'Failed to delete your account. Please try again.',
        );
      },
    });
  }
}