import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user-service';
import { User } from '../../../core/models/user-models';

@Component({
  selector: 'app-personal-info',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './personal-info.html',
  styleUrl: './personal-info.scss',
})
export class PersonalInfo implements OnInit {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  user = signal<User | null>(null);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  isEditing = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  saveMessage = signal<string | null>(null);

  editForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: [''],
    address: [''],
    pictureUrl: [''],
    dateOfBirth: [''],
  });

  ngOnInit(): void {
    this.getUser();
  }

  getUser(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.hasError.set(false);

    this.userService.getUser().subscribe({
      next: (response) => {
        this.user.set(response.data);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to fetch user:', error);
        this.errorMessage.set('Failed to load profile information.');
        this.isLoading.set(false);
        this.hasError.set(true);
      },
    });
  }

  startEditing(): void {
    const currentUser = this.user();

    if (!currentUser) return;

    this.editForm.patchValue({
      firstName: currentUser.firstName ?? '',
      lastName: currentUser.lastName ?? '',
      email: currentUser.email ?? '',
      phoneNumber: currentUser.details?.phoneNumber ?? '',
      address: currentUser.details?.address ?? '',
      pictureUrl: currentUser.details?.pictureUrl ?? '',
      dateOfBirth: currentUser.details?.dob ? currentUser.details.dob.split('T')[0] : '',
    });

    this.saveMessage.set(null);
    this.isEditing.set(true);
  }

  cancelEditing(): void {
    this.isEditing.set(false);
    this.editForm.reset();
    this.saveMessage.set(null);
  }

  saveProfile(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.saveMessage.set(null);

    const formData = this.editForm.getRawValue();

    this.userService
      .editProfile({
        ...formData,
        dateOfBirth: formData.dateOfBirth
          ? new Date(`${formData.dateOfBirth}T00:00:00`).toISOString()
          : '',
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.isEditing.set(false);
          this.saveMessage.set('Profile updated successfully.');
          this.getUser();
        },
        error: (error) => {
          console.error('Failed to update profile:', error);
          this.isSaving.set(false);
          this.saveMessage.set('Failed to update profile. Please try again.');
        },
      });
  }
}
