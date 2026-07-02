import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  rating: number;
  available: boolean;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardModule,
    ButtonModule,
    TagModule,
    RatingModule,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  featuredProducts: Product[] = [
    {
      id: 1,
      name: 'Mountain Tent',
      price: 50000,
      image: 'assets/images/products/tent.jpg',
      rating: 5,
      available: true,
    },
    {
      id: 2,
      name: 'Hiking Backpack',
      price: 35000,
      image: 'assets/images/products/backpack.jpg',
      rating: 4,
      available: true,
    },
    {
      id: 3,
      name: 'Camping Stove',
      price: 20000,
      image: 'assets/images/products/stove.jpg',
      rating: 5,
      available: false,
    },
    {
      id: 4,
      name: 'Sleeping Bag',
      price: 25000,
      image: 'assets/images/products/sleepingbag.jpg',
      rating: 4,
      available: true,
    },
  ];
}
