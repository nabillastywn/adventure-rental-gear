import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';
import { API } from '../constant/api';

export interface Rental {
  id: number;
  product_id: number;
  product_name: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  review_id?: number;
}

export interface CreateRentalResponse {
  id: number;
  status: string;
  user_id: number;
  product_id: number;
}

@Injectable({
  providedIn: 'root',
})
export class RentalsService {
  private http = inject(HttpClient);

  private api = `${environment.apiUrl}/rentals`;

  getRentals() {
    return this.http.get<Rental[]>(this.api);
  }

  getCustomerRentals(userId: number): Observable<Rental[]> {
    return this.http.get<Rental[]>(`${this.api}/customer/${userId}`);
  }

  updateStatus(id: number, status: string) {
    return this.http.put(`${this.api}/${id}/status`, {
      status,
    });
  }

  createRental(data: any): Observable<CreateRentalResponse> {
    return this.http.post<CreateRentalResponse>(
      `${environment.apiUrl}/rentals`,
      data,
    );
  }
  returnRental(id: number) {
    return this.http.put(`${this.api}/${id}/return`, {});
  }

  getMyRentals(userId: number) {
    return this.http.get<Rental[]>(`${API.rental}/user/${userId}`);
  }
}
