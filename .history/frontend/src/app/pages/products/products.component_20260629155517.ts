import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ImageModule } from 'primeng/image';
import { TooltipModule } from 'primeng/tooltip';

import { Product, ProductsService } from '../../core/services/product.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ToolbarModule,
    CardModule,
    ButtonModule,
    TagModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    ImageModule,
    TooltipModule,
  ],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private productService = inject(ProductsService);

  loading = false;

  stats = {
    total: 8,
    category: 4,
    available: 6,
    outStock: 2,
  };

  products: any[] = [];

  ngOnInit(): void {
    this.loadDummy();
  }

  loadDummy() {
    this.loading = true;

    setTimeout(() => {
      this.products = [
        {
          id: 1,
          image: 'https://placehold.co/80x80',
          name: 'Mountain Tent',
          category: 'Camping',
          price: 150000,
          stock: 12,
          status: 'Available',
        },

        {
          id: 2,
          image: 'https://placehold.co/80x80',
          name: 'Hiking Backpack',
          category: 'Hiking',
          price: 85000,
          stock: 8,
          status: 'Available',
        },

        {
          id: 3,
          image: 'https://placehold.co/80x80',
          name: 'Sleeping Bag',
          category: 'Camping',
          price: 60000,
          stock: 0,
          status: 'Out Stock',
        },

        {
          id: 4,
          image: 'https://placehold.co/80x80',
          name: 'Climbing Rope',
          category: 'Climbing',
          price: 50000,
          stock: 4,
          status: 'Available',
        },
      ];

      this.loading = false;
    }, 600);
  }

  refresh() {
    this.loadDummy();
  }

  filter(event: Event) {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  statusSeverity(status: string) {
    return status === 'Available' ? 'success' : 'danger';
  }

  formatPrice(price: number) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(price);
  }
}
