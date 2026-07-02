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

import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { InputTextarea } from 'primeng/inputtextarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';

import { MessageService, ConfirmationService } from 'primeng/api';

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
    DialogModule,
    ConfirmDialogModule,
    ToastModule,
    InputTextarea,
    InputNumberModule,
    SelectModule,
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private productService = inject(ProductsService);

  loading = false;

  displayDialog = false;

  isEdit = false;

  product: Product = {
    name: '',
    description: '',
    category: '',
    rental_price: 0,
  };

  categories = [
    { label: 'Camping', value: 'Camping' },
    { label: 'Climbing', value: 'Climbing' },
    { label: 'Hiking', value: 'Hiking' },
    { label: 'Cycling', value: 'Cycling' },
    { label: 'Water Sport', value: 'Water Sport' },
  ];

  stats = {
    total: 8,
    category: 4,
    available: 6,
    outStock: 2,
  };

  products: Product[] = [];

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;

    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;

        this.stats.total = data.length;

        this.stats.category = new Set(data.map((x) => x.category)).size;

        this.stats.available = data.length;

        this.stats.outStock = 0;

        this.loading = false;
      },

      error: (err) => {
        console.error(err);

        this.loading = false;
      },
    });
  }

  addProduct() {
    this.isEdit = false;

    this.product = {
      name: '',
      description: '',
      category: '',
      rental_price: 0,
    };

    this.displayDialog = true;
  }

  editProduct(product: Product) {
    this.isEdit = true;

    this.product = { ...product };

    this.displayDialog = true;
  }

  saveProduct() {
    if (this.isEdit) {
      console.log('EDIT PRODUCT:', this.product);

      const id = this.product.id;

      if (!id) {
        console.error('ID tidak ditemukan!');
        return;
      }

      const payload = {
        name: this.product.name,
        description: this.product.description,
        category: this.product.category,
        rental_price: Number(this.product.rental_price),
      };

      this.productService.update(id, payload).subscribe({
        next: (res) => {
          console.log('UPDATE SUCCESS:', res);

          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Product updated',
          });

          this.displayDialog = false;
          this.loadProducts();
        },
        error: (err) => {
          console.error('UPDATE FAILED:', err); // 🔥 WAJIB
        },
      });

      return;
    }

    this.productService.create(this.product).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Product created',
        });

        this.displayDialog = false;
        this.loadProducts();
      },
      error: (err) => {
        console.error('CREATE FAILED:', err);
      },
    });
  }

  deleteProduct(product: Product) {
    this.confirmationService.confirm({
      message: `Delete ${product.name}?`,

      header: 'Confirmation',

      icon: 'pi pi-exclamation-triangle',

      accept: () => {
        this.productService.delete(product.id!).subscribe(() => {
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: 'Product deleted',
          });

          this.loadProducts();
        });
      },
    });
  }

  refresh() {
    this.loadProducts();
  }

  filter(event: Event) {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  statusSeverity(status: string) {
    return status === 'Available' ? 'success' : 'danger';
  }

  formatPrice(price: string | number) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',

      currency: 'IDR',

      maximumFractionDigits: 0,
    }).format(Number(price));
  }
}
