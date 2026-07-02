import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Rental {
  id: number;

  username: string;

  product_name: string;

  start_date: string;

  end_date: string;

  total_price: string;

  status: string;
}

@Injectable({
  providedIn: 'root',
})
export class RentalsService {
  private http = inject(HttpClient);

  getRentals(): Observable<Rental[]> {
    return this.http.get<Rental[]>('/api/rentals');
  }

  updateStatus(id: number, status: string) {
    return this.http.put(`${this.api}/${id}/status`, {
      status,
    });
  }
}
