import { Component, signal, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth-service';
import { Router, RouterLink } from '@angular/router';
import { email } from '@angular/forms/signals';

@Component({
  selector: 'app-verify-email',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail {
  private fb = inject(NonNullableFormBuilder);
  authService = inject(AuthService);
  router = inject(Router);

  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  private registeredEmail = this.router.getCurrentNavigation()?.extras.state?.['email'] ?? '';

  verifyForm = this.fb.group({
    email: [this.registeredEmail, [Validators.required, Validators.email]],
    code: ['', Validators.required],
  });

  onSubmit(): void {
    if (this.verifyForm.invalid) {
      this.verifyForm.markAllAsTouched();
      return;
    }
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const data = this.verifyForm.getRawValue();

    this.authService.verifyEmail(data).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.router.navigate(['/auth/login'], {
          state: {
            email: this.verifyForm.controls.email.value,
          },
        });
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.detail || 'Email verification failed. Please try again.');
      },
    });
  }

  resendCode(): void {
    const email = this.verifyForm.controls.email.value;

    if (!email || this.verifyForm.controls.email.invalid) {
      this.verifyForm.controls.email.markAsTouched();
      return;
    }

    this.authService.resendVerificationCode(email).subscribe({
      error: (err) => {
        this.errorMessage.set(err.error?.detail || 'Failed to resend verification code.');
      },
    });
  }
}
