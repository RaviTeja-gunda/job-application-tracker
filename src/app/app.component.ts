import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  template: `
    <nav *ngIf="authService.isLoggedIn()">
      <div>
        <a routerLink="/dashboard">Dashboard</a>
        <a routerLink="/applications">Applications</a>
      </div>
      <div>
        <span style="margin-right: 15px">Hello, {{ authService.getUser()?.name }}</span>
        <button (click)="logout()">Logout</button>
      </div>
    </nav>
    <div class="container">
      <router-outlet></router-outlet>
    </div>
  `
})
export class AppComponent {
  constructor(public authService: AuthService) {}

  logout() {
    this.authService.logout();
  }
}
