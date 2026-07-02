import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private key = 'cart_items';

  getCart() {
    return JSON.parse(localStorage.getItem(this.key) || '[]');
  }

  saveCart(items: any[]) {
    localStorage.setItem(this.key, JSON.stringify(items));
  }

  addToCart(item: any) {
    const cart = this.getCart();

    const existing = cart.find((x: any) => x.id === item.id);

    if (existing) {
      existing.quantity += item.quantity;
    } else {
      cart.push(item);
    }

    this.saveCart(cart);
  }

  updateCart(items: any[]) {
    this.saveCart(items);
  }

  removeItem(id: number) {
    const cart = this.getCart().filter((x: any) => x.id !== id);
    this.saveCart(cart);
  }

  clearCart() {
    localStorage.removeItem(this.key);
  }
}
