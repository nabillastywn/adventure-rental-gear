import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  name: string;
  role: string;
}

export interface DashboardStats {
  users: number;
  products: number;
  rentals: number;
  payments: number;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private http = inject(HttpClient);

  // masih boleh dipakai kalau ada halaman user list
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>('/api/users');
  }

  // INI YANG DIPAKAI DASHBOARD
  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>('/api/dashboard/stats');
  }
}
