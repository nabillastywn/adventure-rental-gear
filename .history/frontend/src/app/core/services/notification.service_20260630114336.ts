@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private http = inject(HttpClient);

  private api = '/api/notifications';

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
