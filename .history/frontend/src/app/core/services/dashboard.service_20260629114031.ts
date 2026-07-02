import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getUsers() {
    return this.http.get<any>(`${this.baseUrl}/users`);
  }

  getProducts() {
    return this.http.get<any>(`${this.baseUrl}/products`);
  }

  getRentals() {
    return this.http.get<any>(`${this.baseUrl}/rentals`);
  }

  getPayments() {
    return this.http.get<any>(`${this.baseUrl}/payments`);
  }
}
