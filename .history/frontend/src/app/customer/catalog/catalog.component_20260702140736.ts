import { Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { ProductsService, Product } from '../../core/services/product.service';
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
export class CatalogComponent implements OnInit {
  search = '';
  selectedCategory = null;
  availableOnly = false;
  priceRange: number[] = [0, 100000];

  products: Product[] = [];

  categories: { label: string; value: string }[] = [];

  ngOnInit(): void {
    this.loadProducts();
  }

  constructor(private productService: ProductsService) {}

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (res: Product[]) => {
        this.products = res;

        const unique = [...new Set(res.map((p) => p.category))];

        this.categories = unique.map((c) => ({
          label: c,
          value: c,
        }));
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  get filteredProducts() {
    return this.products
      .filter((p) => p.name.toLowerCase().includes(this.search.toLowerCase()))
      .filter((p) =>
        this.selectedCategory ? p.category === this.selectedCategory : true,
      )
      .filter((p) => (this.availableOnly ? p.available : true))
      .filter(
        (p) =>
          p.rental_price >= this.priceRange[0] &&
          p.rental_price <= this.priceRange[1],
      );
  }
}
