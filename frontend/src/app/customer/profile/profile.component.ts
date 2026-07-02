import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CardModule } from 'primeng/card';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    AvatarModule,
    ButtonModule,
    TagModule,
    DividerModule,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {
  user = {
    name: 'Maulana Yoga',
    email: 'maulana@email.com',
    phone: '08123456789',
    address: 'Semarang',
  };

  summary = {
    total: 12,
    active: 2,
    completed: 10,
  };

  recentRentals = [
    {
      id: 101,
      product: 'Mountain Tent',
      status: 'PAID',
    },
    {
      id: 102,
      product: 'Backpack',
      status: 'ACTIVE',
    },
  ];
}
