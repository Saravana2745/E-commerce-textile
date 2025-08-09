import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { Color } from 'three';
import { ColorUniform } from 'three/src/renderers/common/Uniform.js';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();
 
  constructor(private http: HttpClient) {}
  setCartCount(count: number) {
    this.cartCountSubject.next(count);
    localStorage.setItem('cartcount', count.toString());
  }

  getCartCount(): number {
    return this.cartCountSubject.value;
  }

  

  addToCart(userId: string, productId: string, quantity: number, size: string, selectedColour: string) {
    return this.http.post('/api/cart', { userId, productId, quantity, size, colour: selectedColour });
  }

  getCart(userId: string) {
    return this.http.get('/api/cart/' + userId);
  }
  
  updateCart(userId: string, items: any[]) {
  return this.http.put('/api/cart/' + userId, { items });
}
}