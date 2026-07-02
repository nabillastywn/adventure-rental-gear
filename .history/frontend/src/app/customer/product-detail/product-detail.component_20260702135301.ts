import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { CardModule } from 'primeng/card';
import { RentalsService } from '../../core/services/rental.service';

import { ProductsService, Product } from '../../core/services/product.service';
import { CartService } from '../services/cart.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonModule,
    TagModule,
    RatingModule,
    InputNumberModule,
    CalendarModule,
    CardModule,
  ],
  providers: [MessageService],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css',
})
export class ProductDetailComponent implements OnInit {
  productId!: number;
  product!: Product;

  quantity: number = 1;
  startDate!: Date;
  endDate!: Date;

  selectedImage: string = '';

  constructor(
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductsService,
    private rentalService: RentalsService,
    private messageService: MessageService,
  ) {
    this.productId = Number(this.route.snapshot.paramMap.get('id'));
  }

  ngOnInit(): void {
    this.loadProduct();
  }

  loadProduct() {
    this.productService.getProduct(this.productId).subscribe({
      next: (res) => {
        this.product = res;

        // fallback image kalau belum ada di backend
        this.selectedImage =
          (this as any).product.image ||
          'https://placehold.co/600x400?text=No+Image';
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  selectImage(img: string) {
    this.selectedImage = img;
  }

  addToCart() {
    const item = {
      id: this.product.id,
      name: this.product.name,
      price: this.product.rental_price, // ✔️ FIX
      image: (this as any).product.image,
      quantity: this.quantity,
      startDate: this.startDate,
      endDate: this.endDate,
    };

    this.cartService.addToCart(item);

    alert('Added to cart!');
  }

  rentNow() {
    const payload = {
      user_id: Number(localStorage.getItem('userId')),
      product_id: this.product.id,
      start_date: this.startDate,
      end_date: this.endDate,
      quantity: this.quantity,
      total_price: this.quantity * this.product.rental_price,
    };

    this.rentalService.createRental(payload).subscribe({
      next: (res) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Rental Success',
          detail: 'Silakan lanjutkan ke pembayaran.',
          life: 1500,
        });

        setTimeout(() => {
          this.router.navigate(['/customer/payment', res.id]);
        }, 1500);
      },
    });
  }
}
