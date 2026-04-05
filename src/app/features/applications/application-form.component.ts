import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApplicationService } from '../../core/services/application.service';

@Component({
  selector: 'app-application-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="card" style="margin-top: 20px; max-width: 600px; margin-left: auto; margin-right: auto;">
      <h2>{{ isEditMode ? 'Edit' : 'Add' }} Application</h2>
      <div *ngIf="errorMessage" class="error" style="margin-bottom: 10px">{{ errorMessage }}</div>
      
      <form [formGroup]="appForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Company Name *</label>
          <input type="text" formControlName="companyName">
        </div>
        <div class="form-group">
          <label>Role *</label>
          <input type="text" formControlName="role">
        </div>
        <div class="form-group">
          <label>Location</label>
          <input type="text" formControlName="location">
        </div>
        <div class="form-group">
          <label>Status *</label>
          <select formControlName="status">
            <option value="APPLIED">Applied</option>
            <option value="INTERVIEW">Interview</option>
            <option value="REJECTED">Rejected</option>
            <option value="OFFER">Offer</option>
          </select>
        </div>
        <div class="form-group">
          <label>Applied Date *</label>
          <input type="date" formControlName="appliedDate">
        </div>
        <div class="form-group">
          <label>Notes</label>
          <textarea formControlName="notes" rows="4"></textarea>
        </div>
        
        <div style="display: flex; gap: 10px; margin-top: 20px;">
          <button type="submit" [disabled]="appForm.invalid">Save</button>
          <button type="button" routerLink="/applications" style="background-color: #6c757d;">Cancel</button>
        </div>
      </form>
    </div>
  `
})
export class ApplicationFormComponent implements OnInit {
  appForm: FormGroup;
  isEditMode = false;
  appId: number | null = null;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private applicationService: ApplicationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.appForm = this.fb.group({
      companyName: ['', Validators.required],
      role: ['', Validators.required],
      location: [''],
      status: ['APPLIED', Validators.required],
      appliedDate: [new Date().toISOString().split('T')[0], Validators.required],
      notes: ['']
    });
  }

  ngOnInit() {
    this.appId = this.route.snapshot.params['id'];
    if (this.appId) {
      this.isEditMode = true;
      this.applicationService.getApplication(this.appId).subscribe({
        next: (data) => this.appForm.patchValue(data),
        error: () => this.errorMessage = 'Failed to load application data'
      });
    }
  }

  onSubmit() {
    if (this.appForm.valid) {
      const request = this.isEditMode 
        ? this.applicationService.updateApplication(this.appId!, this.appForm.value)
        : this.applicationService.createApplication(this.appForm.value);

      request.subscribe({
        next: () => this.router.navigate(['/applications']),
        error: (err) => {
          if (err.error && typeof err.error === 'object') {
             this.errorMessage = Object.values(err.error).join(', ');
          } else {
             this.errorMessage = 'Failed to save application';
          }
        }
      });
    }
  }
}
