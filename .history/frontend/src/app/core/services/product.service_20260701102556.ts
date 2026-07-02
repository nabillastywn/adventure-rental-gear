import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id?: number;
  name: string;
  description: string;
  category: string;
  rental_price: number;
  created_at?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private http = inject(HttpClient);

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>('/api/products');
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`/api/products/${id}`);
  }

  create(product: Product): Observable<Product> {
    return this.http.post<Product>('/api/products', product);
  }

  update(id: number, product: Product): Observable<Product> {
    return this.http.put<Product>(`/api/products/${id}`, product);
  }

  delete(id: number) {
    return this.http.delete(`/api/products/${id}`);
  }
}
