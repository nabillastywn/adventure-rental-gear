import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TableModule,
    TagModule,
    ButtonModule,
    DropdownModule,
    FormsModule,
  ],
  templateUrl: './history.component.html',
  styleUrl: './history.component.css',
})
export class HistoryComponent {
  filterStatus: string = 'ALL';

  statusOptions = [
    { label: 'All', value: 'ALL' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Paid', value: 'PAID' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Returned', value: 'RETURNED' },
  ];

  rentals = [
    {
      id: 101,
      product: 'Mountain Tent',
      date: '2026-06-28',
      total: 150000,
      status: 'PAID',
    },
    {
      id: 102,
      product: 'Hiking Backpack',
      date: '2026-06-27',
      total: 90000,
      status: 'PENDING',
    },
    {
      id: 103,
      product: 'Camping Stove',
      date: '2026-06-25',
      total: 60000,
      status: 'RETURNED',
    },
  ];

  get filteredRentals() {
    if (this.filterStatus === 'ALL') {
      return this.rentals;
    }

    return this.rentals.filter((r) => r.status === this.filterStatus);
  }

  getSeverity(status: string) {
    switch (status) {
      case 'PAID':
        return 'success';
      case 'PENDING':
        return 'warning';
      case 'ACTIVE':
        return 'info';
      case 'RETURNED':
        return 'secondary';
      default:
        return 'contrast';
    }
  }
}
