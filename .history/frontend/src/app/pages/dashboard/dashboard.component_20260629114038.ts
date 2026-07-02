import { Component, OnInit } from '@angular/core';
import { DashboardService } from '../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  users: any[] = [];
  products: any[] = [];
  rentals: any[] = [];
  payments: any[] = [];

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.dashboardService.getUsers().subscribe((res) => {
      this.users = Array.isArray(res) ? res : (res?.data ?? []);
    });

    this.dashboardService.getProducts().subscribe((res) => {
      this.products = Array.isArray(res) ? res : (res?.data ?? []);
    });

    this.dashboardService.getRentals().subscribe((res) => {
      this.rentals = Array.isArray(res) ? res : (res?.data ?? []);
    });

    this.dashboardService.getPayments().subscribe((res) => {
      this.payments = Array.isArray(res) ? res : (res?.data ?? []);
    });
  }
}
