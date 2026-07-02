import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    CardModule,
    TagModule,
    RatingModule,
    FormsModule,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  featuredProducts = [
    {
      id: 1,
      name: 'Mountain Tent',
      price: 50000,
      rating: 5,
      available: true,
      image: 'https://placehold.co/600x400?text=Product',
    },
    {
      id: 2,
      name: 'Hiking Backpack',
      price: 35000,
      rating: 4,
      available: true,
      image: 'https://placehold.co/600x400?text=Product',
    },
    {
      id: 3,
      name: 'Camping Stove',
      price: 20000,
      rating: 5,
      available: false,
      image: 'https://placehold.co/600x400?text=Product',
    },
    {
      id: 4,
      name: 'Sleeping Bag',
      price: 25000,
      rating: 4,
      available: true,
      image: 'https://placehold.co/600x400?text=Product',
    },
  ];
}
