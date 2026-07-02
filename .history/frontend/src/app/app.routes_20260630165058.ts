import { Routes } from '@angular/router';

import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';

import { UsersComponent } from './pages/users/users.component';
import { ProductsComponent } from './pages/products/products.component';
import { InventoryComponent } from './pages/inventory/inventory.component';
import { RentalsComponent } from './pages/rentals/rentals.component';
import { PaymentsComponent } from './pages/payments/payments.component';
import { NotificationsComponent } from './pages/notifications/notifications.component';
import { HistoryComponent } from './pages/history/history.component';
import { ReviewComponent } from './pages/review/review.component';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // ==================================================
  // LOGIN
  // ==================================================
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },

  // ==================================================
  // CUSTOMER
  // ==================================================
  {
    path: '',
    loadComponent: () =>
      import('./layouts/customer-layout/customer-layout.component').then(
        (m) => m.CustomerLayoutComponent,
      ),

    children: [
      {
        path: '',
        loadComponent: () =>
          import('./customer/home/home.component').then((m) => m.HomeComponent),
      },

      {
        path: 'catalog',
        loadComponent: () =>
          import('./customer/catalog/catalog.component').then(
            (m) => m.CatalogComponent,
          ),
      },

      {
        path: 'product/:id',
        loadComponent: () =>
          import('./customer/product-detail/product-detail.component').then(
            (m) => m.ProductDetailComponent,
          ),
      },

      {
        path: 'cart',
        loadComponent: () =>
          import('./customer/cart/cart.component').then((m) => m.CartComponent),
      },

      {
        path: 'checkout',
        loadComponent: () =>
          import('./customer/checkout/checkout.component').then(
            (m) => m.CheckoutComponent,
          ),
      },

      {
        path: 'payment',
        loadComponent: () =>
          import('./customer/payment/payment.component').then(
            (m) => m.PaymentComponent,
          ),
      },

      {
        path: 'history',
        loadComponent: () =>
          import('./customer/history/history.component').then(
            (m) => m.HistoryComponent,
          ),
      },
    ],
  },

  // ==================================================
  // ADMIN
  // ==================================================
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],

    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },

      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },

      { path: 'users', component: UsersComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'inventory', component: InventoryComponent },
      { path: 'rentals', component: RentalsComponent },
      { path: 'payments', component: PaymentsComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'review', component: ReviewComponent },
      { path: 'history', component: HistoryComponent },
    ],
  },

  // ==================================================
  // 404
  // ==================================================
  {
    path: '**',
    redirectTo: '',
  },
];
