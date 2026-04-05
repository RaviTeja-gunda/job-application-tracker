import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ApplicationListComponent } from './features/applications/application-list.component';
import { ApplicationFormComponent } from './features/applications/application-form.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'applications', component: ApplicationListComponent, canActivate: [authGuard] },
  { path: 'applications/new', component: ApplicationFormComponent, canActivate: [authGuard] },
  { path: 'applications/edit/:id', component: ApplicationFormComponent, canActivate: [authGuard] },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' }
];
