import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-customer-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MenubarModule,
    ButtonModule,
    AvatarModule,
    InputTextModule,
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent {
  items: MenuItem[] = [
    {
      label: 'Home',
      routerLink: '/',
    },

    {
      label: 'Products',
      routerLink: '/products',
    },

    {
      label: 'My Rentals',
      routerLink: '/my-rentals',
    },

    {
      label: 'About',
      routerLink: '/about',
    },
  ];
}
