import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { SliderModule } from 'primeng/slider';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';

interface Product {
  id: number;
  name: string;
  price: number;
  rating: number;
  image: string;
  available: boolean;
  category: string;
}

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    CheckboxModule,
    SliderModule,
    TagModule,
    RatingModule,
  ],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.css',
})
export class CatalogComponent {
  search = '';
  selectedCategory = null;
  availableOnly = false;
  priceRange: number[] = [0, 100000];

  sortOption = 'newest';

  sortOptions = [
    { label: 'Newest', value: 'newest' },
    { label: 'Price Low', value: 'low' },
    { label: 'Price High', value: 'high' },
    { label: 'Rating', value: 'rating' },
  ];

  categories = [
    { label: 'Tent', value: 'Tent' },
    { label: 'Backpack', value: 'Backpack' },
    { label: 'Sleeping Bag', value: 'Sleeping Bag' },
    { label: 'Stove', value: 'Stove' },
    { label: 'Accessories', value: 'Accessories' },
  ];

  products: Product[] = [
    {
      id: 1,
      name: 'Mountain Tent',
      price: 50000,
      rating: 5,
      image: 'https://placehold.co/600x400?text=Product',
      available: true,
      category: 'Tent',
    },
    {
      id: 2,
      name: 'Hiking Backpack',
      price: 35000,
      rating: 4,
      image: 'https://placehold.co/600x400?text=Product',
      available: true,
      category: 'Backpack',
    },
    {
      id: 3,
      name: 'Camping Stove',
      price: 20000,
      rating: 5,
      image: 'https://placehold.co/600x400?text=Product',
      available: false,
      category: 'Stove',
    },
    {
      id: 4,
      name: 'Sleeping Bag',
      price: 25000,
      rating: 4,
      image: 'https://placehold.co/600x400?text=Product',
      available: true,
      category: 'Sleeping Bag',
    },
  ];

  get filteredProducts() {
    return this.products
      .filter((p) => p.name.toLowerCase().includes(this.search.toLowerCase()))
      .filter((p) =>
        this.selectedCategory ? p.category === this.selectedCategory : true,
      )
      .filter((p) => (this.availableOnly ? p.available : true))
      .filter(
        (p) => p.price >= this.priceRange[0] && p.price <= this.priceRange[1],
      );
  }
}
