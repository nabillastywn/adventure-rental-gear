import { Component } from '@angular/core';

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

  constructor() {
    this.loadDummyData();
  }

  loadDummyData() {
    this.stats = {
      users: 120,
      products: 45,
      rentals: 18,
      payments: 32,
    };
  }
}
