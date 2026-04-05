import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApplicationService } from '../../core/services/application.service';

@Component({
  selector: 'app-application-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="card" style="margin-top: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h2>My Applications</h2>
        <button routerLink="/applications/new">Add Application</button>
      </div>

      <div style="margin-bottom: 15px;">
        <input type="text" placeholder="Search by company..." (input)="onSearch($event)" style="width: 200px; margin-right: 10px;">
        <select (change)="onStatusFilter($event)" style="width: 150px;">
          <option value="">All Statuses</option>
          <option value="APPLIED">Applied</option>
          <option value="INTERVIEW">Interview</option>
          <option value="REJECTED">Rejected</option>
          <option value="OFFER">Offer</option>
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Role</th>
            <th>Location</th>
            <th>Status</th>
            <th>Applied Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let app of applications">
            <td>{{ app.companyName }}</td>
            <td>{{ app.role }}</td>
            <td>{{ app.location }}</td>
            <td><span class="badge" [ngClass]="app.status.toLowerCase()">{{ app.status }}</span></td>
            <td>{{ app.appliedDate }}</td>
            <td>
              <button [routerLink]="['/applications/edit', app.id]" style="background-color: #28a745;">Edit</button>
              <button (click)="deleteApp(app.id)" style="background-color: #dc3545;">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <p>Total: {{ totalElements }}</p>
        <div>
          <button [disabled]="page === 0" (click)="loadApplications(page - 1)">Previous</button>
          <span>Page {{ page + 1 }} of {{ totalPages }}</span>
          <button [disabled]="page >= totalPages - 1" (click)="loadApplications(page + 1)">Next</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; color: white;}
    .applied { background-color: #17a2b8; }
    .interview { background-color: #ffc107; color: #212529; }
    .rejected { background-color: #dc3545; }
    .offer { background-color: #28a745; }
  `]
})
export class ApplicationListComponent implements OnInit {
  applications: any[] = [];
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;
  statusFilter = '';
  searchQuery = '';

  constructor(private applicationService: ApplicationService) {}

  ngOnInit() {
    this.loadApplications(0);
  }

  loadApplications(pageIndex: number) {
    this.page = pageIndex;
    const params: any = { page: this.page, size: this.size };
    if (this.statusFilter) params.status = this.statusFilter;
    if (this.searchQuery) params.company = this.searchQuery;

    this.applicationService.getApplications(params).subscribe({
      next: (res) => {
        this.applications = res.content;
        this.totalElements = res.totalElements;
        this.totalPages = res.totalPages;
      },
      error: (err) => console.error(err)
    });
  }

  onSearch(event: any) {
    this.searchQuery = event.target.value;
    this.loadApplications(0);
  }

  onStatusFilter(event: any) {
    this.statusFilter = event.target.value;
    this.loadApplications(0);
  }

  deleteApp(id: number) {
    if (confirm('Are you sure you want to delete this application?')) {
      this.applicationService.deleteApplication(id).subscribe({
        next: () => this.loadApplications(this.page),
        error: (err) => alert('Failed to delete application')
      });
    }
  }
}
