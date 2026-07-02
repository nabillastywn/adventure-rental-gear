import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Review {
  id: number;
  rental_id: number;

  user_id: number;
  username: string;

  product_id: number;
  product_name: string;

  rating: number;
  comment: string;
  created_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  private http = inject(HttpClient);

  private api = '/api/reviews';

  getReviews(): Observable<Review[]> {
    return this.http.get<Review[]>(this.api);
  }

  getReview(id: number): Observable<Review> {
    return this.http.get<Review>(`${this.api}/${id}`);
  }

  deleteReview(id: number): Observable<any> {
    return this.http.delete(`${this.api}/${id}`);
  }
}
