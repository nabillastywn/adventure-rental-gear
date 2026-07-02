import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';

import {
  InventoryService,
  Inventory,
} from '../../core/services/inventory.service';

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
    DialogModule,
    InputNumberModule,
  ],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.css',
})
export class InventoryComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private inventoryService = inject(InventoryService);

  inventory: Inventory[] = [];
  loading = false;

  // =========================
  // FORM STATE
  // =========================
  displayDialog = false;

  selectedInventory: Inventory = this.emptyInventory();

  stats = {
    totalItems: 0,
    totalStock: 0,
    available: 0,
    lowStock: 0,
  };

  ngOnInit(): void {
    this.loadInventory();
  }

  // =========================
  // LOAD DATA
  // =========================
  loadInventory(): void {
    this.loading = true;

    this.inventoryService.getInventory().subscribe({
      next: (data) => {
        this.inventory = data;
        this.calculateStats();
        this.loading = false;
      },
      error: (err) => {
        console.error('LOAD ERROR', err);
        this.loading = false;
      },
    });
  }

  refresh(): void {
    this.loadInventory();
  }

  // =========================
  // CREATE / UPDATE STOCK
  // =========================
  openCreate(): void {
    this.selectedInventory = this.emptyInventory();
    this.displayDialog = true;
  }

  openEdit(item: Inventory): void {
    this.selectedInventory = { ...item };
    this.displayDialog = true;
  }

  save(): void {
    const payload = {
      product_id: Number(this.selectedInventory.product_id),
      stock: Number(this.selectedInventory.total_stock),
    };

    if (this.selectedInventory.id) {
      // UPDATE STOCK
      this.inventoryService
        .updateStock(this.selectedInventory.product_id, payload.stock)
        .subscribe({
          next: () => {
            this.loadInventory();
            this.displayDialog = false;
          },
          error: (err) => console.error('UPDATE ERROR', err),
        });
    } else {
      // CREATE INVENTORY
      this.inventoryService.create(payload).subscribe({
        next: () => {
          this.loadInventory();
          this.displayDialog = false;
        },
        error: (err) => console.error('CREATE ERROR', err),
      });
    }
  }

  delete(item: Inventory): void {
    if (!confirm('Delete inventory for product ' + item.product_id + '?')) {
      return;
    }

    this.inventoryService.delete(item.product_id).subscribe({
      next: () => this.loadInventory(),
      error: (err) => console.error('DELETE ERROR', err),
    });
  }

  // =========================
  // FILTER TABLE
  // =========================
  filter(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.dt.filterGlobal(input.value, 'contains');
  }

  // =========================
  // STATS
  // =========================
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

  // =========================
  // UI HELPERS
  // =========================
  getStatus(stock: number): string {
    if (stock <= 0) return 'Out of Stock';
    if (stock <= 5) return 'Low Stock';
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
    if (!item.total_stock) return 0;
    return Math.min((item.available_stock / item.total_stock) * 100, 100);
  }

  // =========================
  // INIT EMPTY OBJECT
  // =========================
  emptyInventory(): Inventory {
    return {
      id: 0,
      product_id: 0,
      total_stock: 0,
      available_stock: 0,
      reserved_stock: 0,
      updated_at: new Date().toISOString(),
    };
  }

  view(item: Inventory): void {
    console.log('VIEW INVENTORY:', item);

    alert(
      `Product ID: ${item.product_id}\n` +
        `Total Stock: ${item.total_stock}\n` +
        `Available: ${item.available_stock}\n` +
        `Reserved: ${item.reserved_stock ?? 0}`,
    );
  }
}
