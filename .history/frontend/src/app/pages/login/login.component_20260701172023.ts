import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { jwtDecode } from 'jwt-decode';

import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

import { AuthService } from '../../core/services/auth-service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, InputTextModule, ButtonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;

  constructor(
    private router: Router,
    private authService: AuthService,
  ) {}

  // ngOnInit() {
  //   const token = localStorage.getItem('token');

  //   if (token) {
  //     this.redirectByRole(token);
  //   }
  // }

  ngOnInit() {}

  // login() {
  //   if (!this.username || !this.password) {
  //     alert('Username dan Password wajib diisi');
  //     return;
  //   }

  //   this.loading = true;

  //   this.authService
  //     .login({
  //       username: this.username,
  //       password: this.password,
  //     })
  //     .subscribe({
  //       next: (res: any) => {
  //         this.authService.saveToken(res.token);
  //         this.loading = false;
  //         this.redirectByRole(res.token);
  //       },
  //       error: (err) => {
  //         this.loading = false;
  //         alert(err.error?.message || 'Login gagal');
  //       },
  //     });
  // }

  login() {
    if (!this.username || !this.password) {
      alert('Username dan Password wajib diisi');
      return;
    }

    this.loading = true;

    this.authService
      .login({
        username: this.username,
        password: this.password,
      })
      .subscribe({
        next: (res: any) => {
          const token = res.token;

          // simpan token
          this.authService.saveToken(token);

          // decode token
          const user: any = jwtDecode(token);

          // simpan user context
          localStorage.setItem('user', JSON.stringify(user));

          this.loading = false;

          this.redirectByRole(user.role);
        },
        error: (err) => {
          this.loading = false;
          alert(err.error?.message || 'Login gagal');
        },
      });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  private redirectByRole(token: string) {
    try {
      const payload: any = jwtDecode(token);

      console.log(payload);

      if (payload.role === 'ADMIN') {
        this.router.navigate(['/admin/dashboard']);
      } else {
        this.router.navigate(['/']);
      }
    } catch (e) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }
}
