import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../cart.service'; // Assuming you have a CartService to manage cart items

@Component({
  selector: 'app-order-success',
  templateUrl: './order-success.component.html',
  styleUrls: ['./order-success.component.css']
})
export class OrderSuccessComponent implements OnInit {
  constructor(private http: HttpClient, private router: Router, private cartService: CartService) {}

  ngOnInit() {
    const orderPayload = JSON.parse(localStorage.getItem('pendingOrder') || '{}');
    if (orderPayload && orderPayload.items && orderPayload.userId) {
      orderPayload.paymentMethod = 'stripe';
      this.http.post('/api/orders', orderPayload).subscribe(() => {
        // Clear cart after successful Stripe order
        this.http.put(`/api/cart/${orderPayload.userId}`, { items: [] }).subscribe(() => {
          localStorage.removeItem('pendingOrder');
          this.cartService.setCartCount(0); // Reset cart count
          localStorage.setItem('cartcount', '0'); // Reset cart count in localStorage
          setTimeout(() => {
            this.router.navigate(['/order-history']);
          }, 1500);
        });
      });
    } else {
      this.router.navigate(['/order-history']);
    }
  }
}