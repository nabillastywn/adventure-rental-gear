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

  inventory: InventoryItem[] = [];

  stats = {
    totalItems: 0,
    available: 0,
    reserved: 0,
    lowStock: 0,
  };

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.loading = true;

    setTimeout(() => {
      this.inventory = [
        {
          id: 1,
          product: 'Mountain Tent',
          warehouse: 'Main Warehouse',
          total: 20,
          reserved: 4,
          available: 16,
          stockPercent: 80,
          status: 'Healthy',
        },

        {
          id: 2,
          product: 'Hiking Backpack',
          warehouse: 'Main Warehouse',
          total: 15,
          reserved: 3,
          available: 12,
          stockPercent: 80,
          status: 'Healthy',
        },

        {
          id: 3,
          product: 'Sleeping Bag',
          warehouse: 'Warehouse A',
          total: 10,
          reserved: 7,
          available: 3,
          stockPercent: 30,
          status: 'Low',
        },

        {
          id: 4,
          product: 'Climbing Rope',
          warehouse: 'Warehouse B',
          total: 12,
          reserved: 11,
          available: 1,
          stockPercent: 8,
          status: 'Critical',
        },

        {
          id: 5,
          product: 'Camping Stove',
          warehouse: 'Warehouse A',
          total: 25,
          reserved: 5,
          available: 20,
          stockPercent: 80,
          status: 'Healthy',
        },
      ];

      this.calculateStats();

      this.loading = false;
    }, 700);
  }

  calculateStats(): void {
    this.stats.totalItems = this.inventory.length;

    this.stats.available = this.inventory.reduce(
      (sum, item) => sum + item.available,
      0,
    );

    this.stats.reserved = this.inventory.reduce(
      (sum, item) => sum + item.reserved,
      0,
    );

    this.stats.lowStock = this.inventory.filter(
      (item) => item.stockPercent <= 30,
    ).length;
  }

  refresh(): void {
    this.loadInventory();
  }

  filter(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  getStatusSeverity(status: string): 'success' | 'warn' | 'danger' {
    switch (status) {
      case 'Healthy':
        return 'success';

      case 'Low':
        return 'warn';

      default:
        return 'danger';
    }
  }

  view(item: InventoryItem): void {
    console.log(item);
  }
}
