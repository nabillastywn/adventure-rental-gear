import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-customer-header',
  standalone: true,
  imports: [MenubarModule, ButtonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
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
  ];
}
