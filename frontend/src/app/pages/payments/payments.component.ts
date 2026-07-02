import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { PaymentsService, Payment } from '../../core/services/payment.service';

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
    DialogModule,
    SelectModule,
    ToastModule,
  ],
  providers: [MessageService],

  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css',
})
export class PaymentsComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private paymentsService = inject(PaymentsService);
  private messageService = inject(MessageService);

  loading = false;

  payments: Payment[] = [];

  displayDialog = false;

  selectedPayment: Payment | null = null;

  statuses = [
    { label: 'Pending', value: 'PENDING' },
    { label: 'Paid', value: 'PAID' },
    { label: 'Failed', value: 'FAILED' },
  ];

  stats = {
    total: 0,
    paid: 0,
    pending: 0,
    revenue: 0,
  };

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    this.loading = true;

    this.paymentsService.getPayments().subscribe({
      next: (data) => {
        this.payments = data;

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
    this.stats.total = this.payments.length;

    this.stats.paid = this.payments.filter(
      (x) => x.payment_status === 'PAID',
    ).length;

    this.stats.pending = this.payments.filter(
      (x) => x.payment_status === 'PENDING',
    ).length;

    this.stats.revenue = this.payments
      .filter((x) => x.payment_status === 'PAID')
      .reduce((sum, item) => sum + Number(item.amount), 0);
  }

  refresh(): void {
    this.loadPayments();
  }

  filter(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  formatCurrency(value: string | number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(value));
  }

  getSeverity(status: string): 'success' | 'warn' | 'danger' {
    switch (status) {
      case 'PAID':
        return 'success';

      case 'PENDING':
        return 'warn';

      default:
        return 'danger';
    }
  }

  formatMethod(method: string | null | undefined): string {
    if (!method) {
      return '-';
    }

    return method.charAt(0).toUpperCase() + method.slice(1).toLowerCase();
  }

  view(payment: Payment): void {
    this.selectedPayment = { ...payment };
    this.displayDialog = true;
  }

  updateStatus(): void {
    console.log('UPDATE CLICK');
    console.log(this.selectedPayment);

    if (!this.selectedPayment) return;

    this.paymentsService
      .updateStatus(
        this.selectedPayment.id,
        this.selectedPayment.payment_status,
      )
      .subscribe({
        next: (res) => {
          console.log(res);

          this.displayDialog = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Rental status updated successfully',
          });
          this.loadPayments();
        },
        error: (err) => {
          console.error(err);
        },
      });
  }
}
