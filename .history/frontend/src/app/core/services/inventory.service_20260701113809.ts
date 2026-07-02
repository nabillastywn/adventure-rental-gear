import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';

export interface Inventory {
  id: number;
  product_id: number;
  total_stock: number;
  available_stock: number;
  reserved_stock?: number;
  updated_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private http = inject(HttpClient);

  // inventory-service base URL
  private api = `${environment.apiUrl}/inventory`;

  // =========================
  // GET ALL INVENTORY
  // =========================
  getInventory(): Observable<Inventory[]> {
    return this.http.get<Inventory[]>(this.api);
  }

  // =========================
  // GET BY PRODUCT ID
  // =========================
  getByProductId(productId: number): Observable<Inventory> {
    return this.http.get<Inventory>(`${this.api}/product/${productId}`);
  }

  // =========================
  // CREATE INVENTORY
  // =========================
  create(payload: {
    product_id: number;
    stock: number;
  }): Observable<Inventory> {
    return this.http.post<Inventory>(this.api, payload);
  }

  // =========================
  // UPDATE STOCK
  // =========================
  updateStock(productId: number, stock: number): Observable<Inventory> {
    return this.http.put<Inventory>(`${this.api}/product/${productId}`, {
      stock,
    });
  }

  // =========================
  // DELETE
  // =========================
  delete(productId: number): Observable<any> {
    return this.http.delete(`${this.api}/product/${productId}`);
  }

  // =========================
  // BATCH (product-with-stock use case)
  // =========================
  getBatch(productIds: number[]): Observable<Inventory[]> {
    return this.http.post<Inventory[]>(`${this.api}/batch`, { productIds });
  }
}
