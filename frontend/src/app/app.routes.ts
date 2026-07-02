import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // =====================================================
  // LOGIN ADMIN
  // =====================================================
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.component').then(
        (m) => m.RegisterComponent,
      ),
  },

  // =====================================================
  // CUSTOMER
  // =====================================================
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
        path: 'payment/:id',
        loadComponent: () =>
          import('./customer//payment/payment.component').then(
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

      {
        path: 'profile',
        loadComponent: () =>
          import('./customer/profile/profile.component').then(
            (m) => m.ProfileComponent,
          ),
      },
    ],
  },

  // =====================================================
  // ADMIN
  // =====================================================
  {
    path: 'admin',
    canActivate: [authGuard],

    loadComponent: () =>
      import('./layouts/admin-layout/admin-layout.component').then(
        (m) => m.AdminLayoutComponent,
      ),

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

      {
        path: 'users',
        loadComponent: () =>
          import('./pages/users/users.component').then((m) => m.UsersComponent),
      },

      {
        path: 'products',
        loadComponent: () =>
          import('./pages/products/products.component').then(
            (m) => m.ProductsComponent,
          ),
      },

      {
        path: 'inventory',
        loadComponent: () =>
          import('./pages/inventory/inventory.component').then(
            (m) => m.InventoryComponent,
          ),
      },

      {
        path: 'rentals',
        loadComponent: () =>
          import('./pages/rentals/rentals.component').then(
            (m) => m.RentalsComponent,
          ),
      },

      {
        path: 'payments',
        loadComponent: () =>
          import('./pages/payments/payments.component').then(
            (m) => m.PaymentsComponent,
          ),
      },

      {
        path: 'notifications',
        loadComponent: () =>
          import('./pages/notifications/notifications.component').then(
            (m) => m.NotificationsComponent,
          ),
      },

      {
        path: 'review',
        loadComponent: () =>
          import('./pages/review/review.component').then(
            (m) => m.ReviewComponent,
          ),
      },

      {
        path: 'history',
        loadComponent: () =>
          import('./pages/history/history.component').then(
            (m) => m.HistoryComponent,
          ),
      },
    ],
  },

  // =====================================================
  // 404
  // =====================================================
  {
    path: '**',
    redirectTo: '',
  },
];
