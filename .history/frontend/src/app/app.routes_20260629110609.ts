import { Routes } from '@angular/router';

import { LoginComponent } from './pages/login/login.component';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';

import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { UsersComponent } from './pages/users/users.component';
import { ProductsComponent } from './pages/products/products.component';
import { InventoryComponent } from './pages/inventory/inventory.component';
import { RentalsComponent } from './pages/rentals/rentals.component';
import { PaymentsComponent } from './pages/payments/payments.component';
import { NotificationsComponent } from './pages/notifications/notifications.component';
import { HistoryComponent } from './pages/history/history.component';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // LOGIN
  {
    path: 'login',
    component: LoginComponent,
  },

  // PROTECTED AREA
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'inventory', component: InventoryComponent },
      { path: 'rentals', component: RentalsComponent },
      { path: 'payments', component: PaymentsComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'history', component: HistoryComponent },
    ],
  },

  // DEFAULT
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: '**',
    redirectTo: 'login',
  },
];
