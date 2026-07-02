import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  InventoryService,
  Inventory,
} from '../../core/services/inventory.service';

import { inject } from '@angular/core';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    TableModule,
    ToolbarModule,
    CardModule,
    ButtonModule,
    TagModule,
    ProgressBarModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
  ],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.css',
})
export class InventoryComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private inventoryService = inject(InventoryService);

  loading = false;

  inventory: Inventory[] = [];

  stats = {
    totalItems: 0,
    totalStock: 0,
    available: 0,
    lowStock: 0,
  };

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.loading = true;

    this.inventoryService.getInventory().subscribe({
      next: (data) => {
        this.inventory = data;

        this.calculateStats();

        this.loading = false;
      },

      error: (err) => {
        console.error(err);

        this.loading = false;
      },
    });
  }

  calculateStats(): void {
    this.stats.totalItems = this.inventory.length;

    this.stats.totalStock = this.inventory.reduce(
      (sum, item) => sum + item.total_stock,

      0,
    );

    this.stats.available = this.inventory.reduce(
      (sum, item) => sum + item.available_stock,

      0,
    );

    this.stats.lowStock = this.inventory.filter(
      (item) => item.available_stock <= 5,
    ).length;
  }

  refresh() {
    this.loadInventory();
  }

  filter(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  getStatus(stock: number): string {
    if (stock <= 0) {
      return 'Out of Stock';
    }

    if (stock <= 5) {
      return 'Low Stock';
    }

    return 'Available';
  }

  getStatusSeverity(status: string): 'success' | 'warn' | 'danger' {
    switch (status) {
      case 'Available':
        return 'success';

      case 'Low Stock':
        return 'warn';

      default:
        return 'danger';
    }
  }

  getStockPercent(item: Inventory): number {
    if (item.total_stock <= 0) {
      return 0;
    }

    return Math.min((item.available_stock / item.total_stock) * 100, 100);
  }

  view(item: Inventory): void {
    console.log(item);
  }
}
