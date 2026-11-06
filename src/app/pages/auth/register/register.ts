import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  authService = inject(AuthService);
  private fb = inject(NonNullableFormBuilder);
  private router = inject(Router);

  isLoading = signal<boolean>(false);
  hasError = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  registeredEmail = signal<string | null>(null);

  registerForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).+$/),
      ],
    ],
  });

  register(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.isLoading.set(true);
    this.hasError.set(false);
    this.errorMessage.set(null);

    const formData = this.registerForm.getRawValue();

    this.authService.registerUser(formData).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.registeredEmail.set(res.data);
        this.router.navigate(['/auth/verify-email'], {
          queryParams: {
            email: res.data,
          },
        });
      },
      error: (err) => {
        this.isLoading.set(false);
        this.hasError.set(true);
        this.errorMessage.set(
          'We couldn’t create your account. Please check your details and try again.',
        );
        console.log('Registration Failed :(' + err.message);
      },
    });
  }
}
