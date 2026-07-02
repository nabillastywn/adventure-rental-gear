import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TimelineModule } from 'primeng/timeline';

interface Notification {
  id: number;

  title: string;

  description: string;

  time: string;

  type: string;
}

@Component({
  selector: 'app-notifications',

  standalone: true,

  imports: [
    CommonModule,
    CardModule,
    ToolbarModule,
    ButtonModule,
    TagModule,
    TimelineModule,
  ],

  templateUrl: './notifications.component.html',

  styleUrl: './notifications.component.css',
})
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];

  stats = {
    total: 0,

    unread: 0,

    today: 0,

    warning: 0,
  };

  ngOnInit() {
    this.loadNotifications();
  }

  loadNotifications() {
    this.notifications = [
      {
        id: 1,

        title: 'Rental Approved',

        description: 'Rental #1002 has been approved.',

        time: '5 minutes ago',

        type: 'Success',
      },

      {
        id: 2,

        title: 'Payment Pending',

        description: 'Waiting payment from Andi Saputra.',

        time: '20 minutes ago',

        type: 'Warning',
      },

      {
        id: 3,

        title: 'Low Stock',

        description: 'Sleeping Bag stock is below minimum.',

        time: '1 hour ago',

        type: 'Danger',
      },

      {
        id: 4,

        title: 'Rental Returned',

        description: 'Mountain Tent has been returned.',

        time: 'Today 09:12',

        type: 'Info',
      },
    ];

    this.stats.total = this.notifications.length;

    this.stats.unread = 2;

    this.stats.today = 4;

    this.stats.warning = 1;
  }

  severity(type: string) {
    switch (type) {
      case 'Success':
        return 'success';

      case 'Warning':
        return 'warn';

      case 'Danger':
        return 'danger';

      default:
        return 'info';
    }
  }
}
