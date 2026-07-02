import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Payment {
  id: number;

  rental_id: number;

  amount: string;

  payment_method: string;

  payment_status: string;

  paid_at: string | null;

  created_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class PaymentsService {
  private http = inject(HttpClient);

  getPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>('/api/payments');
  }

  updateStatus(id: number, status: string) {
    return this.http.put(`${this.api}/${id}/status`, {
      payment_status: status,
    });
  }
}
