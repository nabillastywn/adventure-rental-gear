import { Component } from '@angular/core';
import { DashboardService } from '../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent {
  stats = {
    users: 0,
    products: 0,
    rentals: 0,
    payments: 0,
  };

  loading = true;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.loading = true;

    Promise.all([
      this.dashboardService.getUsers().toPromise(),
      this.dashboardService.getProducts().toPromise(),
      this.dashboardService.getRentals().toPromise(),
      this.dashboardService.getPayments().toPromise(),
    ])
      .then(([users, products, rentals, payments]: any) => {
        this.stats = {
          users: users?.length || 0,
          products: products?.length || 0,
          rentals: rentals?.length || 0,
          payments: payments?.length || 0,
        };

        this.loading = false;
      })
      .catch((err) => {
        console.error('Dashboard error:', err);
        this.loading = false;
      });
  }
}
