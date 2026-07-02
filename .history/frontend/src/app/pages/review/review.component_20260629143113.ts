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
  selector: 'app-reviews',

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

  templateUrl: './reviews.component.html',

  styleUrl: './reviews.component.css',
})
export class ReviewsComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  loading = false;

  reviews: Review[] = [];

  stats = {
    total: 0,

    average: 0,

    positive: 0,

    negative: 0,
  };

  ngOnInit() {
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

          comment: 'Excellent equipment and very clean.',

          date: '2026-06-27',

          status: 'Published',
        },

        {
          id: 2,

          customer: 'Andi Saputra',

          avatar: 'AS',

          product: 'Hiking Backpack',

          rating: 4,

          comment: 'Very comfortable for hiking.',

          date: '2026-06-28',

          status: 'Published',
        },

        {
          id: 3,

          customer: 'Budi Santoso',

          avatar: 'BS',

          product: 'Sleeping Bag',

          rating: 2,

          comment: 'Need better cleaning before rental.',

          date: '2026-06-29',

          status: 'Pending',
        },
      ];

      this.calculate();

      this.loading = false;
    }, 700);
  }

  calculate() {
    this.stats.total = this.reviews.length;

    this.stats.average =
      this.reviews.reduce((a, b) => a + b.rating, 0) / this.reviews.length;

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

  severity(status: string) {
    return status === 'Published' ? 'success' : 'warn';
  }

  view(review: Review) {
    console.log(review);
  }
}
