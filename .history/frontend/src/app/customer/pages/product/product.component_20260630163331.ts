import { Component, inject } from '@angular/core';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product',

  standalone: true,

  templateUrl: './product.component.html',

  styleUrl: './product.component.css',
})
export class ProductComponent {
  private productService = inject(ProductService);

  products: any[] = [];

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
      },
    });
  }
}
