import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Select, SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';

import { RentalsService, Rental } from '../../core/services/rental.service';

@Component({
  selector: 'app-rentals',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    TableModule,
    ToolbarModule,
    CardModule,
    ButtonModule,
    TagModule,
    AvatarModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
    DialogModule,
    SelectModule,
    ToastModule,
  ],
  providers: [MessageService],

  templateUrl: './rentals.component.html',
  styleUrl: './rentals.component.css',
})
export class RentalsComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private rentalsService = inject(RentalsService);
  private messageService = inject(MessageService);

  loading = false;
  rentals: Rental[] = [];

  // =========================
  // STATS
  // =========================
  stats = {
    total: 0,
    active: 0,
    pending: 0,
    returned: 0,
  };

  // =========================
  // VIEW DIALOG
  // =========================
  viewDialog = false;
  selectedRental: Rental | null = null;

  statuses = [
    {
      label: 'Pending',
      value: 'PENDING',
    },
    {
      label: 'Active',
      value: 'ACTIVE',
    },
    {
      label: 'Returned',
      value: 'RETURNED',
    },
    {
      label: 'Cancelled',
      value: 'CANCELLED',
    },
  ];

  selectedStatus = '';
  updatingStatus = false;

  ngOnInit(): void {
    this.loadRentals();
  }

  loadRentals(): void {
    this.loading = true;

    this.rentalsService.getRentals().subscribe({
      next: (data) => {
        this.rentals = data;
        this.calculateStats();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  calculateStats(): void {
    this.stats.total = this.rentals.length;
    this.stats.active = this.rentals.filter(
      (x) => x.status === 'ACTIVE',
    ).length;
    this.stats.pending = this.rentals.filter(
      (x) => x.status === 'PENDING',
    ).length;
    this.stats.returned = this.rentals.filter(
      (x) => x.status === 'RETURNED',
    ).length;
  }

  refresh(): void {
    this.loadRentals();
  }

  filter(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.dt.filterGlobal(input.value, 'contains');
  }

  // =========================
  // VIEW DIALOG ACTION
  // =========================
  view(rental: Rental): void {
    this.selectedRental = { ...rental };
    this.selectedStatus = rental.status;
    this.viewDialog = true;
  }

  // updateStatus(): void {
  //   if (!this.selectedRental) return;

  //   this.updatingStatus = true;

  //   this.rentalsService
  //     .updateStatus(this.selectedRental.id, this.selectedStatus)
  //     .subscribe({
  //       next: () => {
  //         this.selectedRental!.status = this.selectedStatus;

  //         this.messageService.add({
  //           severity: 'success',
  //           summary: 'Success',
  //           detail: 'Rental status updated successfully',
  //         });

  //         this.loadRentals();
  //         this.updatingStatus = false;
  //         this.viewDialog = false;
  //       },
  //       error: (err) => {
  //         console.error(err);

  //         this.messageService.add({
  //           severity: 'error',
  //           summary: 'Error',
  //           detail: 'Failed to update rental status',
  //         });

  //         this.updatingStatus = false;
  //       },
  //     });
  // }

  updateStatus(): void {
    if (!this.selectedRental) return;

    this.updatingStatus = true;

    const request =
      this.selectedStatus === 'RETURNED'
        ? this.rentalsService.returnRental(this.selectedRental.id)
        : this.rentalsService.updateStatus(
            this.selectedRental.id,
            this.selectedStatus,
          );

    request.subscribe({
      next: () => {
        this.selectedRental!.status = this.selectedStatus;

        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Rental status updated successfully',
        });

        this.loadRentals();

        this.updatingStatus = false;
        this.viewDialog = false;
      },
      error: (err) => {
        console.error(err);

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update rental status',
        });

        this.updatingStatus = false;
      },
    });
  }

  closeDialog(): void {
    this.viewDialog = false;
    this.selectedRental = null;
  }

  formatCurrency(value: string | number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(value));
  }

  getStatusSeverity(status: string): 'success' | 'warn' | 'danger' | 'info' {
    switch (status) {
      case 'ACTIVE':
        return 'info';
      case 'RETURNED':
        return 'success';
      case 'PENDING':
        return 'warn';
      default:
        return 'danger';
    }
  }

  getAvatar(username: string): string {
    return username
      .split(' ')
      .map((x) => x.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }
}
