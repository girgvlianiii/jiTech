import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth-service';
import { RouterLink, Router } from '@angular/router';
import { TokenService } from '../../../core/services/token-service';

@Component({
  selector: 'app-login',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  formGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  isLoading = signal<boolean>(false);
  hasError = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  get emailError(): string | null {
    const control = this.formGroup.controls.email;

    if (!control.touched || control.valid) return null;

    if (control.hasError('required')) return 'Email address is required.';
    if (control.hasError('email')) return 'Please enter a valid email address.';

    return null;
  }

  get passwordError(): string | null {
    const control = this.formGroup.controls.password;

    if (!control.touched || control.valid) return null;

    if (control.hasError('required')) return 'Password is required.';

    return null;
  }

  login(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.hasError.set(false);
    this.errorMessage.set(null);

    const formData = this.formGroup.getRawValue();

    this.authService.loginUser(formData).subscribe({
      next: (res) => {
        this.tokenService.saveTokens(res.data.accessToken, res.data.refreshToken);
        this.isLoading.set(false);
        this.router.navigate(['/profile']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.hasError.set(true);
        this.errorMessage.set(
          'We couldn’t sign you in. Please check your email and password and try again.',
        );
        console.error('Login failed:', err);
      },
    });
  }
}
