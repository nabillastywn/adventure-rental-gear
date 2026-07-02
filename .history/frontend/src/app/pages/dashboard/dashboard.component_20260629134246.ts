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
    products: 840,
    rentals: 35,
    payments: 29,
  };

  ngOnInit() {
    console.log('Dashboard ngOnInit');
    this.loadUsers();
  }

  loadUsers() {
    console.log('loadUsers');

    this.loading = true;

    this.dashboardService.getUsers().subscribe({
      next: (users) => {
        console.log('Users:', users);

        this.stats.users = users.length;

        this.loading = false;
      },
      error: (err) => {
        console.error('ERROR', err);

        this.loading = false;
      },
    });
  }
}
