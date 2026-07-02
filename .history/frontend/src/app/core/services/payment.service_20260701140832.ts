import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';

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

  private api = `${environment.apiUrl}/payments`;

  getPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>('/api/payments');
  }

  updateStatus(id: number, status: string) {
    return this.http.patch(`${this.api}/${id}/status`, {
      payment_status: status,
    });
  }
}
