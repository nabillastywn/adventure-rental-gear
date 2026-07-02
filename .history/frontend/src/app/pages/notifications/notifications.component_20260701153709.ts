import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';

import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';

import {
  Notification,
  NotificationService,
} from '../../core/services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ToolbarModule,
    CardModule,
    ButtonModule,
    TagModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    TooltipModule,
    DialogModule,
  ],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css',
})
export class NotificationsComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  private notificationService = inject(NotificationService);

  loading = false;

  displayViewDialog = false;

  selectedNotification!: Notification;

  notifications: Notification[] = [];

  stats = {
    total: 0,
    unread: 0,
    read: 0,
    latest: '-',
  };

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications() {
    this.loading = true;

    this.notificationService.getNotifications().subscribe({
      next: (res) => {
        this.notifications = res;

        this.calculateStats();

        this.loading = false;
      },

      error: (err) => {
        console.error(err);

        this.loading = false;
      },
    });
  }

  calculateStats() {
    this.stats.total = this.notifications.length;

    this.stats.unread = this.notifications.filter((x) => !x.is_read).length;

    this.stats.read = this.notifications.filter((x) => x.is_read).length;

    this.stats.latest = this.notifications.length
      ? this.notifications[0].created_at
      : '-';
  }

  refresh() {
    this.loadNotifications();
  }

  filter(event: Event) {
    const input = event.target as HTMLInputElement;

    this.dt.filterGlobal(input.value, 'contains');
  }

  getSeverity(read: boolean): 'success' | 'warn' {
    return read ? 'success' : 'warn';
  }

  markAsRead(notification: Notification) {
    this.notificationService
      .markAsRead(notification.id)
      .subscribe(() => this.loadNotifications());
  }

  delete(notification: Notification) {
    this.notificationService
      .deleteNotification(notification.id)
      .subscribe(() => this.loadNotifications());
  }

  view(notification: Notification) {
    this.selectedNotification = { ...notification };
    this.displayViewDialog = true;
  }

  formatDate(date: string) {
    return new Date(date).toLocaleString('id-ID');
  }
}
