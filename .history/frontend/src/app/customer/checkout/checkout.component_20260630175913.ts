import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';

import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    CardModule,
    ButtonModule,
    CalendarModule,
    InputTextModule,
  ],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
  cartItems: any[] = [];

  customer = {
    name: '',
    phone: '',
    address: '',
  };

  rentDate!: Date;
  returnDate!: Date;

  constructor(private cartService: CartService) {}

  ngOnInit() {
    this.cartItems = this.cartService.getCart();
  }

  getTotal() {
    return this.cartItems.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);
  }

  submitOrder() {
    if (
      !this.customer.name ||
      !this.customer.phone ||
      !this.rentDate ||
      !this.returnDate
    ) {
      alert('Lengkapi data checkout');
      return;
    }

    const payload = {
      customer: this.customer,
      rentDate: this.rentDate,
      returnDate: this.returnDate,
      items: this.cartItems,
      total: this.getTotal(),
    };

    console.log('ORDER PAYLOAD:', payload);

    alert('Order submitted (dummy). Next: connect Rental Service');

    // nanti:
    // this.rentalService.createRental(payload)
  }
}
