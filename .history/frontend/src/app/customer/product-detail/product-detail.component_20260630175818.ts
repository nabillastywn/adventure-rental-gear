import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { CardModule } from 'primeng/card';
import { CartService } from '../services/cart.service';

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
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css',
})
export class ProductDetailComponent {
  constructor(
    private cartService: CartService,
    private route: ActivatedRoute,
  ) {
    this.productId = Number(this.route.snapshot.paramMap.get('id'));
  }
  productId!: number;

  quantity: number = 1;

  startDate!: Date;
  endDate!: Date;

  product = {
    id: 1,
    name: 'Mountain Tent',
    price: 50000,
    rating: 5,
    stock: 10,
    available: true,
    description: `
      High-quality mountain tent designed for extreme weather.
      Waterproof, windproof, and easy to set up in under 10 minutes.
    `,
    images: [
      'assets/images/products/tent.jpg',
      'assets/images/products/tent2.jpg',
      'assets/images/products/tent3.jpg',
    ],
  };

  selectedImage = this.product.images[0];

  selectImage(img: string) {
    this.selectedImage = img;
  }

  addToCart() {
    const item = {
      id: this.product.id,
      name: this.product.name,
      price: this.product.price,
      image: this.product.images[0],
      quantity: this.quantity,
      startDate: this.startDate,
      endDate: this.endDate,
    };

    this.cartService.addToCart(item);

    alert('Added to cart!');
  }
}
