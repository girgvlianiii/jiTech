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
  isResending = signal<boolean>(false);

  hasError = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  emailTouched = signal<boolean>(false);
  codeTouched = signal<boolean>(false);

  constructor() {
    this.route.queryParams.subscribe((params) => {
      this.email.set(params['email'] ?? null);
    });
  }

  get emailError(): string | null {
    const email = this.email()?.trim() ?? '';

    if (!this.emailTouched() || !email) {
      return null;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return 'Please enter a valid email address.';
    }

    return null;
  }

  get codeError(): string | null {
    const code = this.code().trim();

    if (!this.codeTouched() || !code) {
      return null;
    }

    if (!/^\d{6}$/.test(code)) {
      return 'Verification code must contain exactly 6 digits.';
    }

    return null;
  }

  clearMessages(): void {
    this.hasError.set(false);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  verifyEmail(): void {
    this.emailTouched.set(true);
    this.codeTouched.set(true);

    const email = this.email()?.trim() ?? '';
    const code = this.code().trim();

    if (
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{6}$/.test(code) ||
      this.isLoading()
    ) {
      return;
    }

    this.isLoading.set(true);
    this.clearMessages();

    this.authService.verifyEmail({ email, code }).subscribe({
      next: (res) => {
        this.tokenService.saveTokens(res.data.accessToken, res.data.refreshToken);
        this.isLoading.set(false);
        this.router.navigate(['/profile']);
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
    const email = this.email()?.trim() ?? '';

    if (
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      this.isResending() ||
      this.isLoading()
    ) {
      this.emailTouched.set(true);
      return;
    }

    this.isResending.set(true);
    this.clearMessages();

    this.authService.resendCode(email).subscribe({
      next: () => {
        this.isResending.set(false);
        this.successMessage.set('A new verification code has been sent to your email.');
        this.code.set('');
        this.codeTouched.set(false);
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
