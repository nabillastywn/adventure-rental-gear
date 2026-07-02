import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, RouterModule, CardModule, ButtonModule, TagModule],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.css',
})
export class PaymentComponent {
  rentalId!: number;

  status: 'PENDING' | 'PAID' = 'PENDING';

  constructor(private route: ActivatedRoute) {
    this.rentalId = Number(this.route.snapshot.paramMap.get('id'));
  }

  payNow() {
    // simulasi payment success
    setTimeout(() => {
      this.status = 'PAID';

      alert('Payment Success! (simulasi)');

      // nanti real:
      // emit RabbitMQ -> payment.paid
      // update backend payment service
    }, 1500);
  }
}
