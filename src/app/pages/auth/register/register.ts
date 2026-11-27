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

  get firstNameError(): string | null {
    const control = this.registerForm.controls.firstName;

    if (!control.touched || control.valid) return null;

    if (control.hasError('required')) return 'First name is required.';
    if (control.hasError('minlength')) return 'First name must be at least 2 characters.';

    return null;
  }

  get lastNameError(): string | null {
    const control = this.registerForm.controls.lastName;

    if (!control.touched || control.valid) return null;

    if (control.hasError('required')) return 'Last name is required.';
    if (control.hasError('minlength')) return 'Last name must be at least 2 characters.';

    return null;
  }

  get emailError(): string | null {
    const control = this.registerForm.controls.email;

    if (!control.touched || control.valid) return null;

    if (control.hasError('required')) return 'Email address is required.';
    if (control.hasError('email')) return 'Please enter a valid email address.';

    return null;
  }

  get passwordError(): string | null {
    const control = this.registerForm.controls.password;

    if (!control.touched || control.valid) return null;

    if (control.hasError('required')) return 'Password is required.';
    if (control.hasError('minlength')) return 'Password must be at least 8 characters.';
    if (control.hasError('pattern'))
      return 'Password must contain an uppercase letter and a special character.';

    return null;
  }

  isPasswordRequirementMet(requirement: 'length' | 'uppercase' | 'special'): boolean {
    const password = this.registerForm.controls.password.value;

    switch (requirement) {
      case 'length':
        return password.length >= 8;

      case 'uppercase':
        return /[A-Z]/.test(password);

      case 'special':
        return /[!@#$%^&*(),.?":{}|<>]/.test(password);
    }
  }
}
