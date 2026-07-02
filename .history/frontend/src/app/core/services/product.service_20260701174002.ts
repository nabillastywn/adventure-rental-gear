import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API } from '../constant/api';

export interface Product {
  id?: number;
  name: string;
  description: string;
  category: string;
  rental_price: number;
  image?: string; // ✔️ tambahkan ini
  created_at?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private http = inject(HttpClient);

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(API.product);
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${API.product}/${id}`);
  }

  create(product: Product): Observable<Product> {
    return this.http.post<Product>(API.product, product);
  }

  update(id: number, product: Product): Observable<Product> {
    return this.http.put<Product>(`${API.product}/${id}`, product);
  }

  delete(id: number) {
    return this.http.delete(`${API.product}/${id}`);
  }
}
