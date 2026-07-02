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

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private http = inject(HttpClient);

  // private api = '/api/inventory';
  private api = `${environment.apiUrl}/inventory`;

  getInventory() {
    return this.http.get<Inventory[]>(this.api);
  }
}
