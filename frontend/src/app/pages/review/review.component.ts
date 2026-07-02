import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';

import { Review, ReviewService } from '../../core/services/review.service';

@Component({
  selector: 'app-review',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ToolbarModule,
    CardModule,
    ButtonModule,
    TagModule,
    RatingModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
    DialogModule,
  ],
  templateUrl: './review.component.html',
  styleUrl: './review.component.css',
})
export class ReviewComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private reviewService = inject(ReviewService);

  loading = false;

  displayDialog = false;
  selectedReview: Review | null = null;

  reviews: Review[] = [];

  stats = {
    total: 0,
    average: 0,
    fiveStar: 0,
    latest: '-',
  };

  ngOnInit(): void {
    this.loadReviews();
  }

  loadReviews() {
    this.loading = true;

    this.reviewService.getReviews().subscribe({
      next: (res) => {
        this.reviews = res;

        this.calculateStats();

        this.loading = false;
      },
      error: (err) => {
        console.error(err);

        this.loading = false;
      },
    });
  }

  calculateStats() {
    this.stats.total = this.reviews.length;

    this.stats.fiveStar = this.reviews.filter((x) => x.rating === 5).length;

    this.stats.average = this.reviews.length
      ? Number(
          (
            this.reviews.reduce((a, b) => a + b.rating, 0) / this.reviews.length
          ).toFixed(1),
        )
      : 0;

    this.stats.latest = this.reviews.length ? this.reviews[0].created_at : '-';
  }

  refresh() {
    this.loadReviews();
  }

  filter(event: Event) {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  formatDate(date: string) {
    return new Date(date).toLocaleString('id-ID');
  }

  view(review: Review) {
    this.selectedReview = review;
    this.displayDialog = true;
  }

  delete(review: Review) {
    const confirmDelete = confirm(
      `Hapus review ID #${review.id}? Tindakan ini tidak bisa dibatalkan.`,
    );

    if (!confirmDelete) return;

    this.reviewService.deleteReview(review.id).subscribe({
      next: () => {
        this.loadReviews();
      },
      error: (err) => {
        console.error(err);
      },
    });
  }
}
