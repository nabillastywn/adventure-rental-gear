import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

import { UserService, User } from '../../core/services/user.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    TableModule,
    ToolbarModule,
    ButtonModule,
    CardModule,
    TagModule,
    AvatarModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
    ProgressSpinnerModule,
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css',
})
export class UsersComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private userService = inject(UserService);

  users: User[] = [];

  loading = false;

  stats = {
    total: 0,
    admin: 0,
    customer: 0,
    active: 0,
  };

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;

    this.userService.getAll().subscribe({
      next: (res) => {
        this.users = res;

        this.calculateStats();

        this.loading = false;
      },

      error: (err) => {
        console.error(err);

        this.loading = false;
      },
    });
  }

  refresh(): void {
    this.loadUsers();
  }

  calculateStats(): void {
    this.stats.total = this.users.length;

    this.stats.admin = this.users.filter(
      (x) => x.role.toLowerCase() === 'admin',
    ).length;

    this.stats.customer = this.users.filter(
      (x) => x.role.toLowerCase() === 'customer',
    ).length;

    this.stats.active = this.users.length;
  }

  getRoleSeverity(
    role: string,
  ): 'danger' | 'info' | 'success' | 'warn' | 'secondary' | 'contrast' {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'danger';

      case 'customer':
        return 'info';

      default:
        return 'secondary';
    }
  }

  getInitial(name: string): string {
    if (!name) return '?';

    return name
      .split(' ')
      .map((x) => x.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  globalFilter(event: Event) {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  view(user: User) {
    console.log(user);
  }

  addUser() {
    console.log('Coming Soon');
  }
}
