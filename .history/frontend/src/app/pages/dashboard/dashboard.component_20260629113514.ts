import { Component } from '@angular/core';
import { DashboardService } from '../../core/services/dashboard.service';
import { firstValueFrom } from 'rxjs';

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

  async ngOnInit() {
    await this.loadStats();
  }

  async loadStats() {
    try {
      this.loading = true;

      const [users, products, rentals, payments]: any = await Promise.all([
        firstValueFrom(this.dashboardService.getUsers()),
        firstValueFrom(this.dashboardService.getProducts()),
        firstValueFrom(this.dashboardService.getRentals()),
        firstValueFrom(this.dashboardService.getPayments()),
      ]);

      this.stats = {
        users: this.extractLength(users),
        products: this.extractLength(products),
        rentals: this.extractLength(rentals),
        payments: this.extractLength(payments),
      };
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      this.loading = false;
    }
  }

  private extractLength(res: any): number {
    if (!res) return 0;
    if (Array.isArray(res)) return res.length;
    if (Array.isArray(res.data)) return res.data.length;
    return 0;
  }
}
