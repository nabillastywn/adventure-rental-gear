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
    users: 0,
    products: 0,
    rentals: 0,
    payments: 0,
  };
}
