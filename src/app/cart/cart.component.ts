import { Component, OnInit } from '@angular/core';
import { CartService } from '../cart.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
  imports: [CommonModule]
})
export class CartComponent implements OnInit {
  cart: any = { items: [] };
  userId: string | null = localStorage.getItem('userId');
  loading = true;

  constructor(private cartService: CartService, private router: Router) {}

  sizePriceMap: { [key: string]: number } = {
    'S': 0,
    'M': 0,
    'L': 50,
    'XL': 100,
    'XXL': 150
  };

  ngOnInit(): void {
    if (this.userId) {
      this.cartService.getCart(this.userId).subscribe({
        next: (cart) => {
          this.cart = cart || { items: [] };
          this.loading = false;
        },
        error: () => {
          this.cart = { items: [] };
          this.loading = false;
        }
      });
    }
  }

  incrementQuantity(index: number) {
    const item = this.cart.items[index];
    item.quantity++;
    this.updateCart();
  }

  decrementQuantity(index: number) {
    const item = this.cart.items[index];
    if (item.quantity > 1) {
      item.quantity--;
      this.updateCart();
    }
  }

  getBasePrice(item: any): number {
    const base = (item.productId.price || 0) + (this.sizePriceMap[item.size] || 0);
    return base;
  }

  getDiscountedPrice(item: any): number {
    const base = this.getBasePrice(item);
    const discount = item.productId.discount || 0;
    return base - (base * discount / 100);
  }

  removeItem(index: number) {
    this.cart.items.splice(index, 1);
    this.updateCart();
     localStorage.setItem('cart', JSON.stringify(this.cart)); // this.cart is your new cart object
    window.dispatchEvent(new Event('storage')); // This will trigger updateCartCount in app.component.ts
    
  }

  removeAll() {
    this.cart.items = [];
    this.updateCart();
    // After successfully adding to cart and updating localStorage:
    localStorage.setItem('cart', JSON.stringify(this.cart)); // this.cart is your new cart object
    window.dispatchEvent(new Event('storage')); // This will trigger updateCartCount in app.component.ts
  }

  updateCart() {
    
    if (this.userId) {
      this.cartService.updateCart(this.userId, this.cart.items).subscribe({
        next: () => {
          this.cartService.getCart(this.userId!).subscribe(cart => this.cart = cart);
        },
        error: () => { alert('Failed to update cart.'); }
      });
    }
  }
  getColourHex(colourName: string, product: any): string {
  const colourObj = product.colours?.find((c: any) => c.name === colourName);
  return colourObj ? colourObj.hex : '#fff';
}

  buyNow(item: any) {
    // Prepare order item details
    const orderItem = {
      product: item.productId,
      size: item.size,
      colour: item.colour, // Ensure colour is included
      quantity: item.quantity,
      basePrice: this.getBasePrice(item),
      discount: item.productId.discount || 0,
      finalPrice: this.getDiscountedPrice(item)
    };
    // Navigate to order page with single item
    this.router.navigate(['/order'], { state: { buyNowItem: orderItem } });
  }

  buyAll() {
    // Prepare all items for order
    const orderItems = this.cart.items.map((item: { productId: { discount: any; }; size: any; quantity: any; colour: any; }) => ({
      product: item.productId,
      size: item.size,
      colour: item.colour, // Ensure colour is included
      quantity: item.quantity,
      basePrice: this.getBasePrice(item),
      discount: item.productId.discount || 0,
      finalPrice: this.getDiscountedPrice(item)
    }));
    // Navigate to order page with all items
    this.router.navigate(['/order'], { state: { buyAllItems: orderItems } });
  }

  getTotal(): number {
    return this.cart.items.reduce((sum: number, item: any) => {
      const price = item.productId.discount && item.productId.discount > 0
        ? this.getDiscountedPrice(item)
        : this.getBasePrice(item);
      return sum + (price * item.quantity);
    }, 0);
  }
}