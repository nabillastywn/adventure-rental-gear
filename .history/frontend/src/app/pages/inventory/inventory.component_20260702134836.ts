import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  InventoryService,
  Inventory,
  Product,
} from '../../core/services/inventory.service';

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
import { DropdownModule } from 'primeng/dropdown';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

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
    DropdownModule,
    SelectModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.css',
})
export class InventoryComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  constructor(private messageService: MessageService) {}
  private inventoryService = inject(InventoryService);

  loading = false;

  inventory: Inventory[] = [];

  products: Product[] = [];

  selectedProduct: Product | null = null;

  stats = {
    totalItems: 0,
    totalStock: 0,
    available: 0,
    lowStock: 0,
  };

  // =========================
  // DIALOG STATE
  // =========================
  displayDialog = false;
  selectedItem: Inventory | null = null;

  // ADD INVENTORY
  addDialog = false;
  newInventory = {
    product_id: null as any,
    stock: null as any,
  };

  ngOnInit(): void {
    this.loadInventory();
    this.loadProducts();
  }

  loadProducts(): void {
    this.inventoryService.getProducts().subscribe({
      next: (res) => {
        this.products = res;
        // console.log(res);
      },
      error: (err) => console.error(err),
    });
  }

  loadInventory(): void {
    this.loading = true;

    this.inventoryService.getInventory().subscribe({
      next: (data) => {
        this.inventory = data;
        console.log(data);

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

  // =========================
  // VIEW DETAIL (DIALOG)
  // =========================
  view(item: Inventory): void {
    this.selectedItem = item;
    this.displayDialog = true;
  }

  closeDialog(): void {
    this.displayDialog = false;
    this.selectedItem = null;
  }

  // =========================
  // ADD INVENTORY
  // =========================
  openAddDialog(): void {
    this.addDialog = true;
    this.newInventory = { product_id: null, stock: null };
  }

  createInventory(): void {
    if (!this.newInventory.product_id || !this.newInventory.stock) return;

    this.inventoryService
      .createInventory({
        product_id: this.newInventory.product_id,
        stock: this.newInventory.stock,
      })
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Inventory added',
          });
          this.addDialog = false;
          this.loadInventory();
        },
        error: (err) => console.error(err),
      });
  }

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
    if (item.total_stock <= 0) return 0;
    return Math.min((item.available_stock / item.total_stock) * 100, 100);
  }
}
