import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  loading = false;

  stats = {
    users: 120,
    products: 840,
    rentals: 35,
    payments: 29,
  };
}
