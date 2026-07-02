import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private http = inject(HttpClient);

  private api = 'http://localhost/api/notifications';

  getNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(this.api);
  }

  markAsRead(id: number): Observable<any> {
    return this.http.patch(`${this.api}/${id}/read`, {});
  }

  deleteNotification(id: number): Observable<any> {
    return this.http.delete(`${this.api}/${id}`);
  }

  getNotification(id: number): Observable<Notification> {
    return this.http.get<Notification>(`${this.api}/${id}`);
  }
}
