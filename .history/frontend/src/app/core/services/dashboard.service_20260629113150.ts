import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environment/environment';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getUsers() {
    return this.http.get(`${this.baseUrl}/users`);
  }

  getProducts() {
    return this.http.get(`${this.baseUrl}/products`);
  }

  getRentals() {
    return this.http.get(`${this.baseUrl}/rentals`);
  }

  getPayments() {
    return this.http.get(`${this.baseUrl}/payments`);
  }
}
