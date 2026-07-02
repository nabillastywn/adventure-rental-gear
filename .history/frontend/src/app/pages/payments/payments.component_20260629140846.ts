import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';

interface Payment {
  id: number;
  invoice: string;
  customer: string;
  method: string;
  amount: number;
  date: string;
  status: string;
}

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    TableModule,
    ToolbarModule,
    CardModule,
    ButtonModule,
    TagModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
  ],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css',
})
export class PaymentsComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  loading = false;

  payments: Payment[] = [];

  stats = {
    total: 0,
    paid: 0,
    pending: 0,
    revenue: 0,
  };

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments() {
    this.loading = true;

    setTimeout(() => {
      this.payments = [
        {
          id: 1,
          invoice: 'INV-2026001',
          customer: 'Maulana Yoga',
          method: 'Bank Transfer',
          amount: 450000,
          date: '2026-06-28',
          status: 'Paid',
        },

        {
          id: 2,
          invoice: 'INV-2026002',
          customer: 'Andi Saputra',
          method: 'QRIS',
          amount: 180000,
          date: '2026-06-29',
          status: 'Pending',
        },

        {
          id: 3,
          invoice: 'INV-2026003',
          customer: 'Budi Santoso',
          method: 'Cash',
          amount: 275000,
          date: '2026-06-29',
          status: 'Paid',
        },

        {
          id: 4,
          invoice: 'INV-2026004',
          customer: 'Rina Putri',
          method: 'E-Wallet',
          amount: 320000,
          date: '2026-06-30',
          status: 'Paid',
        },
      ];

      this.calculateStats();

      this.loading = false;
    }, 700);
  }

  calculateStats() {
    this.stats.total = this.payments.length;

    this.stats.paid = this.payments.filter((x) => x.status === 'Paid').length;

    this.stats.pending = this.payments.filter(
      (x) => x.status === 'Pending',
    ).length;

    this.stats.revenue = this.payments
      .filter((x) => x.status === 'Paid')
      .reduce((a, b) => a + b.amount, 0);
  }

  refresh() {
    this.loadPayments();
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

  getSeverity(status: string): 'success' | 'warn' {
    return status === 'Paid' ? 'success' : 'warn';
  }

  view(payment: Payment) {
    console.log(payment);
  }
}
