import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);

  getProducts() {
    return forkJoin({
      products: this.http.get<any[]>('http://localhost/api/products'),

      inventory: this.http.get<any[]>('http://localhost/api/inventory'),
    }).pipe(
      map((result) => {
        return result.products.map((product) => {
          const stock = result.inventory.find(
            (x) => x.product_id === product.id,
          );

          return {
            ...product,

            stock: stock?.available_stock ?? 0,
          };
        });
      }),
    );
  }
}
