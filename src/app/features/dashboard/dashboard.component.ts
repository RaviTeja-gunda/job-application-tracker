import { Component, OnInit } from '@angular/core';
import { DashboardService } from '../../core/services/dashboard.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card" style="margin-top: 20px;">
      <h2>Dashboard Overview</h2>
      <div *ngIf="summary" style="display: flex; justify-content: space-between; margin-top: 20px;">
        <div class="stat-box">
          <h3>Total</h3>
          <p>{{ summary.totalApplications }}</p>
        </div>
        <div class="stat-box" *ngFor="let item of summary.statusCounts | keyvalue">
          <h3>{{ item.key }}</h3>
          <p>{{ item.value }}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stat-box {
      flex: 1;
      padding: 20px;
      margin: 0 10px;
      background: #f8f9fa;
      border-radius: 8px;
      text-align: center;
      border: 1px solid #e9ecef;
    }
    .stat-box h3 { font-size: 16px; color: #6c757d; margin-bottom: 10px; }
    .stat-box p { font-size: 24px; font-weight: bold; margin: 0; color: #007bff; }
  `]
})
export class DashboardComponent implements OnInit {
  summary: any;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.dashboardService.getSummary().subscribe({
      next: (data) => this.summary = data,
      error: (err) => console.error(err)
    });
  }
}
