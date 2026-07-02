import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';

import { RentalsService, Rental } from '../../core/services/rental.service';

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
export class HistoryComponent implements OnInit {
  constructor(private rentalService: RentalsService) {}

  rentals: Rental[] = [];

  filterStatus = 'ALL';

  statusOptions = [
    { label: 'All', value: 'ALL' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Paid', value: 'PAID' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Returned', value: 'RETURNED' },
  ];

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory() {
    const userId = Number(localStorage.getItem('userId'));

    this.rentalService.getMyRentals(userId).subscribe({
      next: (res) => {
        this.rentals = res;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  get filteredRentals() {
    if (this.filterStatus === 'ALL') return this.rentals;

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

  giveReview(rental: Rental) {
    console.log(rental);
  }
}
