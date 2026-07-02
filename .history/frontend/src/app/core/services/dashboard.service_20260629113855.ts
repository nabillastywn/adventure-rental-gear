import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { forkJoin, map } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { normalizeArrayResponse } from '../utils/api-response.util';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private api: ApiService) {}

  getDashboardData() {
    return forkJoin({
      users: this.api.get<any>('users'),
      products: this.api.get<any>('products'),
      rentals: this.api.get<any>('rentals'),
      payments: this.api.get<any>('payments'),
    }).pipe(
      map((res) => ({
        users: normalizeArrayResponse(res.users),
        products: normalizeArrayResponse(res.products),
        rentals: normalizeArrayResponse(res.rentals),
        payments: normalizeArrayResponse(res.payments),
      })),
    );
  }

  async getDashboardDataAsync() {
    return await firstValueFrom(this.getDashboardData());
  }
}
