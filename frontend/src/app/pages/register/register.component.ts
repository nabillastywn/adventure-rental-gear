import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    CardModule,
    ToastModule,
    RouterModule,
  ],
  providers: [MessageService],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private http = inject(HttpClient);
  private router = inject(Router);
  private messageService = inject(MessageService);

  username = '';
  password = '';
  loading = false;

  register() {
    if (!this.username || !this.password) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validasi',
        detail: 'Username dan password wajib diisi',
      });
      return;
    }

    this.loading = true;

    this.http
      .post('http://localhost:3001/register', {
        username: this.username,
        password: this.password,
      })
      .subscribe({
        next: () => {
          this.loading = false;

          this.messageService.add({
            severity: 'success',
            summary: 'Berhasil',
            detail: 'Register berhasil, silakan login',
          });

          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 800);
        },
        error: (err) => {
          this.loading = false;

          this.messageService.add({
            severity: 'error',
            summary: 'Gagal',
            detail: err.error?.message || 'Register gagal',
          });
        },
      });
  }
}
