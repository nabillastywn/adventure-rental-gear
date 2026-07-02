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

import { RentalsService, Rental } from '../../core/services/rental.service';
import {
  ReviewService,
  CreateReview,
} from '../../core/services/review.service';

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
  ],
  templateUrl: './history.component.html',
  styleUrl: './history.component.css',
})
export class HistoryComponent implements OnInit {
  private rentalService = inject(RentalsService);
  private reviewService = inject(ReviewService);

  rentals: Rental[] = [];

  loading = false;

  displayDetail = false;
  displayReview = false;

  rating = 5;

  comment = '';

  selectedRental: Rental | null = null;

  userId = Number(localStorage.getItem('userId'));

  reviewDialog = false;

  reviewRating = 5;
  reviewComment = '';

  reviewRentalId: number | null = null;
  reviewProductId: number | null = null;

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

  load() {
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

  loadHistory() {
    const userId = Number(localStorage.getItem('userId'));

    if (!userId) {
      return;
    }

    this.loading = true;

    this.rentalService.getCustomerRentals(userId).subscribe({
      next: (res) => {
        this.rentals = res;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  get filteredRentals() {
    if (this.filterStatus === 'ALL') {
      return this.rentals;
    }

    return this.rentals.filter((x) => x.status === this.filterStatus);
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

  openDetail(r: any) {
    this.selectedRental = r;
    this.displayDetail = true;
  }

  openReview(r: any) {
    this.reviewRentalId = r.id;
    this.reviewProductId = r.product_id;

    this.reviewRating = 5;
    this.reviewComment = '';

    this.reviewDialog = true;
  }

  // submitReview() {
  //   if (!this.selectedRental) return;

  //   const userId = Number(localStorage.getItem('userId'));

  //   const data: CreateReview = {
  //     rental_id: this.selectedRental.id,
  //     user_id: userId,
  //     product_id: this.selectedRental.product_id,
  //     rating: this.rating,
  //     comment: this.comment,
  //   };

  //   this.reviewService.createReview(data).subscribe({
  //     next: () => {
  //       alert('Review berhasil dikirim');

  //       this.displayReview = false;

  //       this.loadHistory();
  //     },
  //     error: (err) => {
  //       console.error(err);

  //       alert(err.error?.message ?? 'Gagal mengirim review');
  //     },
  //   });
  // }

  submitReview() {
    if (!this.reviewRentalId || !this.reviewProductId) return;

    this.reviewService
      .createReview({
        user_id: this.userId,
        product_id: this.reviewProductId,
        rental_id: this.reviewRentalId, // WAJIB
        rating: this.reviewRating,
        comment: this.reviewComment,
      })
      .subscribe({
        next: () => {
          this.reviewDialog = false;
          this.load();
        },
        error: (err) => {
          console.error('REVIEW ERROR:', err.error);
        },
      });
  }
}
