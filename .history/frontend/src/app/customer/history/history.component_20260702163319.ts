import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { DialogModule } from 'primeng/dialog';
import { RatingModule } from 'primeng/rating';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { RentalsService, Rental } from '../../core/services/rental.service';
import { ReviewService } from '../../core/services/review.service';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    TagModule,
    ButtonModule,
    DropdownModule,
    DialogModule,
    RatingModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './history.component.html',
  styleUrl: './history.component.css',
})
export class HistoryComponent implements OnInit {
  private rentalService = inject(RentalsService);
  private reviewService = inject(ReviewService);
  private messageService = inject(MessageService);

  rentals: Rental[] = [];
  loading = false;

  userId = Number(localStorage.getItem('userId'));

  // FILTER
  filterStatus = 'ALL';

  statusOptions = [
    { label: 'All', value: 'ALL' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Paid', value: 'PAID' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Returned', value: 'RETURNED' },
  ];

  // DETAIL
  displayDetail = false;
  selectedRental: Rental | null = null;
  selectedDetail: Rental | null = null;

  // REVIEW (ONLY ONE STATE)
  reviewDialog = false;
  reviewRating = 5;
  reviewComment = '';
  reviewRentalId: number | null = null;
  reviewProductId: number | null = null;

  ngOnInit(): void {
    this.loadHistory();
  }

  // =========================
  // LOAD DATA
  // =========================
  loadHistory() {
    if (!this.userId) return;

    this.loading = true;

    this.rentalService.getCustomerRentals(this.userId).subscribe({
      next: (res: any) => {
        this.rentals = res;
        this.loading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  // =========================
  // FILTER
  // =========================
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

  // =========================
  // DETAIL
  // =========================
  openDetail(r: Rental) {
    this.selectedRental = r;
    this.displayDetail = true;
  }

  // =========================
  // REVIEW OPEN
  // =========================
  openReview(r: any) {
    this.selectedDetail = r;

    this.reviewRentalId = r.id;
    this.reviewProductId = r.product_id;

    this.reviewRating = 5;
    this.reviewComment = '';

    this.reviewDialog = true;
  }

  // =========================
  // SUBMIT REVIEW
  // =========================
  submitReview() {
    if (!this.reviewRentalId || !this.reviewProductId) return;

    this.reviewService
      .createReview({
        user_id: this.userId,
        product_id: this.reviewProductId,
        rental_id: this.reviewRentalId,
        rating: this.reviewRating,
        comment: this.reviewComment,
      })
      .subscribe({
        next: () => {
          this.reviewDialog = false;
          this.loadHistory();

          // ✅ SUCCESS TOAST
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Review berhasil dikirim',
          });
        },

        error: (err) => {
          console.error('REVIEW ERROR:', err.error);

          if (err.error?.message === 'Review already exists') {
            this.messageService.add({
              severity: 'warn',
              summary: 'Info',
              detail: 'Kamu sudah memberikan review untuk rental ini',
            });
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Gagal mengirim review',
            });
          }
        },
      });
  }
}
