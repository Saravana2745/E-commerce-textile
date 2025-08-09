import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { loadStripe } from '@stripe/stripe-js';
import { CartService } from '../cart.service'; // Assuming you have a CartService to manage cart items

declare var window: any; // For Stripe

@Component({
  selector: 'app-order',
  templateUrl: './order.component.html',
  styleUrls: ['./order.component.css'],
  imports: [CommonModule, FormsModule]
})
export class OrderComponent implements OnInit {
  cartItems: any[] = [];
  subtotal = 0;
  cartcount = 0; // Assuming you have a cart service to manage this
  gst = 0;
  total = 0;
  user: any = { name: '', address: '', phone: '' };
  paymentMethod = 'cod';
  onlineMethod = '';
  editUserMode = false;
  userId: string | null = localStorage.getItem('userId');
  showConfirmModal: boolean = false;
  showSuccessModal = false;

  constructor(private router: Router, private http: HttpClient, private cartService: CartService) {}
  
  ngOnInit() {
    const nav = window.history.state;
    if (nav && nav.buyAllItems) {
      this.cartItems = nav.buyAllItems;
    } else if (nav && nav.buyNowItem) {
      this.cartItems = [nav.buyNowItem];
    } else {
      this.cartItems = this.getCartItems();
    }
    this.calculateTotals();
    this.fetchUserProfile();
     
    window.scrollTo({ top: 0, behavior: 'smooth' });
  
  
  }

  getCartItems() {
    // Replace with your cart service logic if needed
    return [];
  }

  calculateTotals() {
    this.subtotal = this.cartItems.reduce((sum, item) => sum + item.finalPrice * item.quantity, 0);
    this.gst = this.subtotal * 0.05;
    this.total = this.subtotal + this.gst;
  }

  async payWithStripe() {
    const stripe = await loadStripe(''); // Replace with your key

    // Save order payload for success page
    localStorage.setItem('pendingOrder', JSON.stringify({
      userId: this.userId,
      items: this.cartItems.map(item => ({
        product: item.productId,
        productName: item.productName || item.product?.name,
        quantity: item.quantity,
        finalPrice: item.finalPrice
      })),
      userDetails: this.user,
      paymentMethod: 'stripe',
      onlineMethod: '',
      total: this.total
    }));

    // Create a payment session on your backend
    this.http.post('/api/create-stripe-session', {
      items: this.cartItems.map(item => ({
        name: item.productName || item.product?.name,
        amount: Math.round(item.finalPrice * 100), // Stripe expects amount in cents
        quantity: item.quantity
      })),
      user: this.user
    }).subscribe(async (session: any) => {
      await stripe?.redirectToCheckout({ sessionId: session.id });
    });
  }
  

  fetchUserProfile() {
    if (!this.userId) return;
    this.http.get<any>(`/api/profile/${this.userId}`).subscribe({
      next: data => {
        this.user = {
          name: data.name || '',
          address: data.address || '',
          phone: data.phone || ''
        };
      },
      error: () => {
        this.user = { name: '', address: '', phone: '' };
      }
    });
  }

  enableEditUser() {
    this.editUserMode = true;
  }
    getColourHex(colourName: string, product: any): string {
  if (!product || !product.colours) return '#fff';
  const colourObj = product.colours.find((c: any) => c.name === colourName);
  return colourObj ? colourObj.hex : '#fff';
}

  saveUserProfile() {
    if (!this.userId) return;
    this.http.put<any>(`/api/profile/${this.userId}`, this.user).subscribe({
      next: data => {
        this.user = {
          name: data.name || '',
          address: data.address || '',
          phone: data.phone || ''
        };
        this.editUserMode = false;
      },
      error: () => {
        // Handle error
      }
    });
  }

  goBack() {
    window.history.back();
  }

  cancelOrder() {
    this.cartItems = [];
    window.history.replaceState({}, '', window.location.pathname);
    this.router.navigate(['/cart']);
  }

  placeOrder() {
     if (this.paymentMethod === 'stripe') {
    this.payWithStripe();
    return; // Do NOT place order now!
  }
    this.showConfirmModal = true; // Hide confirmation modal
  }
  confirmOrder() {
    
    if (localStorage.getItem('adminToken') || localStorage.getItem('isAdmin')) {
      alert('Admin cannot order.');
      return;
    }
    if (!this.cartItems || this.cartItems.length === 0) {
      alert('No products found in the cart');
      return;
    }
    if (!this.user || !this.user.name || !this.user.address || !this.user.phone) {
      alert('User details are incomplete');
      return;
    }
    if (!this.paymentMethod) {
      alert('Payment method is not selected');
      return;
    }

    const orderPayload = {
      userId: this.userId,
     items: this.cartItems.map(item => ({
  product: item.productId || item._id || (item.product && item.product._id),
  productName: item.productName || item.product?.name,
  quantity: item.quantity,
  finalPrice: item.finalPrice,
  size:item.size,
  colour: item.colour, // Ensure colour is included
  colourHex: this.getColourHex(item.colour, item.product) // <-- Save hex
})),
      userDetails: this.user,
      paymentMethod: this.paymentMethod,
      onlineMethod: this.onlineMethod,
      total: this.total
    };
   this.http.post('/api/orders', orderPayload).subscribe({
    next: (res: any) => {
      this.http.put(`/api/cart/${this.userId}`, { items: [] }).subscribe(() => {
        this.cartItems = [];
        this.cartcount = 0; // Reset cart count
        this.cartService.setCartCount(0);
        localStorage.setItem('cartcount', '0'); // Reset cart count in localStorage
        this.showConfirmModal = false;
        this.showSuccessModal = true;
        setTimeout(() => {
          this.showSuccessModal = false;
          this.router.navigate(['/order-history']);
        }, 2200); // Show animation for 2.2 seconds
      });
    },
    error: () => {
      this.showConfirmModal = false;
      alert('Failed to place order.');
    }
  });
}
}
