import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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

interface Rental {
  id: number;
  customer: string;
  avatar: string;
  product: string;
  startDate: string;
  endDate: string;
  total: number;
  status: string;
}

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
  ],
  templateUrl: './rentals.component.html',
  styleUrl: './rentals.component.css',
})
export class RentalsComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  loading = false;

  rentals: Rental[] = [];

  stats = {
    total: 0,
    active: 0,
    completed: 0,
    pending: 0,
  };

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.loading = true;

    setTimeout(() => {
      this.rentals = [
        {
          id: 1001,
          customer: 'Maulana Yoga',
          avatar: 'MY',
          product: 'Mountain Tent',
          startDate: '2026-06-25',
          endDate: '2026-06-28',
          total: 450000,
          status: 'Completed',
        },

        {
          id: 1002,
          customer: 'Andi Saputra',
          avatar: 'AS',
          product: 'Hiking Backpack',
          startDate: '2026-06-29',
          endDate: '2026-07-01',
          total: 180000,
          status: 'Active',
        },

        {
          id: 1003,
          customer: 'Budi Santoso',
          avatar: 'BS',
          product: 'Sleeping Bag',
          startDate: '2026-07-02',
          endDate: '2026-07-05',
          total: 240000,
          status: 'Pending',
        },
      ];

      this.calculateStats();

      this.loading = false;
    }, 700);
  }

  calculateStats() {
    this.stats.total = this.rentals.length;

    this.stats.active = this.rentals.filter(
      (x) => x.status === 'Active',
    ).length;

    this.stats.completed = this.rentals.filter(
      (x) => x.status === 'Completed',
    ).length;

    this.stats.pending = this.rentals.filter(
      (x) => x.status === 'Pending',
    ).length;
  }

  refresh() {
    this.loadData();
  }

  filter(event: Event) {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value);
  }

  getStatusSeverity(status: string): 'success' | 'warn' | 'info' {
    switch (status) {
      case 'Completed':
        return 'success';

      case 'Active':
        return 'info';

      default:
        return 'warn';
    }
  }

  view(rental: Rental) {
    console.log(rental);
  }
}
