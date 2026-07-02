import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environment/environment';
import cors from 'cors';



@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));

  login(data: any) {
    return this.http.post(`${this.baseUrl}/auth/login`, data);
  }
}
