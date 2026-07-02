import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';

export interface Inventory {
  id: number;
  product_id: number;
  total_stock: number;
  available_stock: number;
  updated_at: string;
}

// 👉 TAMBAHAN PRODUCT DTO
export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  rental_price: number;
}

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private http = inject(HttpClient);

  private inventoryApi = `${environment.apiUrl}/inventory`;
  private productApi = `${environment.apiUrl}/products`;

  // =========================
  // INVENTORY
  // =========================
  getInventory() {
    return this.http.get<Inventory[]>(this.inventoryApi);
  }

  createInventory(payload: { product_id: number; stock: number }) {
    return this.http.post(this.inventoryApi, payload);
  }

  async addStock(productId: number, stock: number) {
    const res = await InventoryRepository.addStock(productId, stock);
    return res.rows[0];
  }

  // =========================
  // PRODUCTS (UNTUK DROPDOWN)
  // =========================
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.productApi);
  }
}
