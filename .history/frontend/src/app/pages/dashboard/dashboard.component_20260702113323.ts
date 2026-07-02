import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  loading = false;

  stats = {
    users: 0,
    products: 0,
    rentals: 0,
    payments: 0,
  };

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.loading = true;

    this.dashboardService.getStats().subscribe({
      next: (res) => {
        this.stats = {
          users: res.users ?? 0,
          products: res.products ?? 0,
          rentals: res.rentals ?? 0,
          payments: res.payments ?? 0,
        };

        this.loading = false;
      },
      error: (err) => {
        console.error('Dashboard error:', err);
        this.loading = false;
      },
    });
  }
}
