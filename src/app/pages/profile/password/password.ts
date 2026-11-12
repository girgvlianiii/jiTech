import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { UserService } from '../../../core/services/user-service';

const passwordsMatchValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const newPassword = control.get('newPassword')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!newPassword || !confirmPassword) return null;

  return newPassword === confirmPassword ? null : { passwordsMismatch: true };
};

@Component({
  selector: 'app-password',
  imports: [ReactiveFormsModule],
  templateUrl: './password.html',
  styleUrl: './password.scss',
})
export class Password {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  isSaving = signal(false);
  message = signal<string | null>(null);
  isSuccess = signal(false);

  showCurrentPassword = signal(false);
  showNewPassword = signal(false);
  showConfirmPassword = signal(false);

  passwordForm = this.fb.nonNullable.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsMatchValidator },
  );

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { currentPassword, newPassword } = this.passwordForm.getRawValue();

    this.isSaving.set(true);
    this.message.set(null);

    this.userService.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isSuccess.set(true);
        this.message.set('Your password has been changed successfully.');
        this.passwordForm.reset();
      },
      error: (error) => {
        console.error('Failed to change password:', error);
        this.isSaving.set(false);
        this.isSuccess.set(false);
        this.message.set('Failed to change password. Check your current password and try again.');
      },
    });
  }
}
