import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { RatingModule } from 'primeng/rating';
// import { InputTextareaModule } from 'primeng/inputtextarea';

import { RentalsService, Rental } from '../../core/services/rental.service';
import { ReviewService } from '../../core/services/review.service';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [
    CommonModule,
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

  userId = Number(localStorage.getItem('userId'));

  rentals: Rental[] = [];
  loading = false;
  rating = 5;
  comment = '';
  filterStatus = 'ALL';

  statusOptions = [
    { label: 'All', value: 'ALL' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Paid', value: 'PAID' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Returned', value: 'RETURNED' },
  ];

  // DETAIL
  displayReview = false;
  displayDetail = false;
  selectedRental: Rental | null = null;

  // REVIEW
  reviewDialog = false;
  reviewRating = 5;
  reviewComment = '';
  reviewRentalId: number | null = null;
  reviewProductId: number | null = null;

  ngOnInit(): void {
    this.load();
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

  // DETAIL
  openDetail(r: Rental) {
    this.selectedRental = r;
    this.displayReview = true;
  }

  // REVIEW
  openReview(r: Rental) {
    this.reviewRentalId = r.id;
    this.reviewProductId = r.product_id;
    this.reviewRating = 5;
    this.reviewComment = '';
    this.reviewDialog = true;
  }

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
          this.load();
        },
        error: (err: any) => console.error(err),
      });
  }
}
