import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { RatingModule } from 'primeng/rating';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

interface Review {
  id: number;

  customer: string;

  avatar: string;

  product: string;

  rating: number;

  comment: string;

  date: string;

  status: string;
}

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
    RatingModule,
    TagModule,
    AvatarModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
  ],
  templateUrl: './review.component.html',
  styleUrl: './review.component.css',
})
export class ReviewComponent implements OnInit {
  @ViewChild('dt')
  dt!: Table;

  loading = false;

  reviews: Review[] = [];

  stats = {
    total: 0,

    average: 0,

    positive: 0,

    negative: 0,
  };

  ngOnInit(): void {
    this.loadReviews();
  }

  loadReviews() {
    this.loading = true;

    setTimeout(() => {
      this.reviews = [
        {
          id: 1,
          customer: 'Maulana Yoga',
          avatar: 'MY',
          product: 'Mountain Tent',
          rating: 5,
          comment: 'Excellent equipment and fast service.',
          date: '2026-06-25',
          status: 'Published',
        },

        {
          id: 2,
          customer: 'Andi Saputra',
          avatar: 'AS',
          product: 'Sleeping Bag',
          rating: 4,
          comment: 'Product is clean and comfortable.',
          date: '2026-06-26',
          status: 'Published',
        },

        {
          id: 3,
          customer: 'Budi Santoso',
          avatar: 'BS',
          product: 'Carrier Backpack',
          rating: 2,
          comment: 'Need better maintenance.',
          date: '2026-06-27',
          status: 'Pending',
        },
      ];

      this.calculateStats();

      this.loading = false;
    }, 700);
  }

  calculateStats() {
    this.stats.total = this.reviews.length;

    this.stats.average = Number(
      (
        this.reviews.reduce((sum, item) => sum + item.rating, 0) /
        this.reviews.length
      ).toFixed(1),
    );

    this.stats.positive = this.reviews.filter((x) => x.rating >= 4).length;

    this.stats.negative = this.reviews.filter((x) => x.rating <= 2).length;
  }

  refresh() {
    this.loadReviews();
  }

  filter(event: Event) {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  severity(status: string): 'success' | 'warn' {
    return status === 'Published' ? 'success' : 'warn';
  }

  view(review: Review) {
    console.log(review);
  }
}
