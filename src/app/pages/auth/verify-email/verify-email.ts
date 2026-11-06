import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { TokenService } from '../../../core/services/token-service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-verify-email',
  imports: [RouterLink, FormsModule],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail {
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  email = signal<string | null>(null);
  code = signal<string>('');
  isLoading = signal<boolean>(false);
  hasError = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  isResending = signal<boolean>(false);

  constructor() {
    this.route.queryParams.subscribe((params) => {
      this.email.set(params['email'] ?? null);
    });
  }

  verifyEmail(): void {
    const email = this.email()?.trim();
    const code = this.code().trim();

    if (!email || !code || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.hasError.set(false);
    this.errorMessage.set(null);

    this.authService.verifyEmail({ email, code }).subscribe({
      next: (res) => {
        this.tokenService.saveTokens(res.data.accessToken, res.data.refreshToken);

        this.isLoading.set(false);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.hasError.set(true);
        this.errorMessage.set(
          'We couldn’t verify your email. Please check your verification code and try again.',
        );

        console.error('Email verification failed:', err);
      },
    });
  }

  resendCode(): void {
    const email = this.email()?.trim();

    if (!email || this.isResending() || this.isLoading()) {
      return;
    }

    this.isResending.set(true);
    this.hasError.set(false);
    this.errorMessage.set(null);

    this.authService.resendCode(email).subscribe({
      next: () => {
        this.isResending.set(false);
        console.log('Verification code resent successfully');
      },
      error: (err) => {
        this.isResending.set(false);
        this.hasError.set(true);
        this.errorMessage.set('We couldn’t resend the verification code. Please try again.');

        console.error('Resending verification code failed:', err);
      },
    });
  }
}
