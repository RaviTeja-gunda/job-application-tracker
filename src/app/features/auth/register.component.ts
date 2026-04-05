import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="card" style="max-width: 400px; margin: 50px auto;">
      <h2>Register</h2>
      <div *ngIf="errorMessage" class="error">{{ errorMessage }}</div>
      <div *ngIf="successMessage" style="color: green; margin-bottom: 10px">{{ successMessage }}</div>
      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Name</label>
          <input type="text" formControlName="name">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" formControlName="email">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" formControlName="password">
        </div>
        <button type="submit" [disabled]="registerForm.invalid">Register</button>
      </form>
      <p style="margin-top: 15px">Already have an account? <a routerLink="/login">Login here</a></p>
    </div>
  `
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage = '';
  successMessage = '';

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.authService.register(this.registerForm.value).subscribe({
        next: () => {
          this.successMessage = 'Registration successful! You can now login.';
          this.registerForm.reset();
        },
        error: (err) => {
          if (err.error && typeof err.error === 'object') {
             this.errorMessage = Object.values(err.error).join(', ');
          } else {
             this.errorMessage = err.error?.error || 'Registration failed';
          }
        }
      });
    }
  }
}
