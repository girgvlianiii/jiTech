import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  selector: 'app-login',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(NonNullableFormBuilder);
  private registeredEmail = history.state?.email ?? '';

  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  hasError = signal<boolean>(false);

  loginForm = this.fb.group({
    email: [this.registeredEmail, [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const data = this.loginForm.getRawValue();

    this.authService.loginUser(data).subscribe({
      next: (res) => {
        this.isLoading.set(false);

        this.authService.saveTokens(res.data.accessToken, res.data.refreshToken);

        this.router.navigate(['/']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.detail || 'Login failed. Please try again.');
      },
    });
  }
}
