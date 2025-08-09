import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '../services/product.service';
import { CommonModule } from '@angular/common';
import { Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../cart.service';
@Component({
  selector: 'app-productdetails',
  templateUrl: './productdetails.component.html',
  styleUrls: ['./productdetails.component.css'],
  imports: [CommonModule, FormsModule]

})
export class ProductdetailsComponent implements OnInit {
  product: any;
  loading = true;
  selectedImage: string = '';
  productImages: string[] = [];
  availablesizes: string[] = ['S', 'M', 'L', 'XL', 'XXL']; // Example sizes, adjust as needed
  selectedsize: string = 'M'; // Default selected size
  purchaseQuantity: number = 1; // Initialize purchase count
  purchaseCount: number = 0; // Initialize purchase count
imgUrl: any;
  http: any;
  selectedColour: string = '';
  
  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private location: Location, // Inject Location service for navigation
    private router: Router, // Inject Router service for navigation
    private cartService: CartService // Inject CartService for cart operations
  ) {}

 ngOnInit(): void {
  this.route.paramMap.subscribe(params => {
    const id = params.get('id');
    if (id) {
      this.loadProduct(id);
    }
  });
}
getColourHex(colourName: string): string {
  const colourObj = this.product.colours?.find((c: any) => c.name === colourName);
  return colourObj ? colourObj.hex : '#fff';
}
loadProduct(id: string) {
  this.loading = true;
  this.productService.getProduct(id).subscribe({
    next: (product) => {
      this.product = product;
      this.productImages = [
        ...(product.photo ? [product.photo] : []),
        ...(product.photos || [])
      ];
      this.selectedImage = this.productImages.length > 0 ? 'http://localhost:3000' + this.productImages[0] : '';
      // Set first colour as default if available
      if (product.colours && product.colours.length > 0) {
        this.selectedColour = product.colours[0].name;
      } else {
        this.selectedColour = '';
      }
      this.loading = false;
    },
    error: () => {
      this.loading = false;
    }
  });
}
  sizePriceMap : { [key: string]: number } = {
    's' : 0,
    'm' : 0,
    'L' : 50,
    'XL' : 100,
    'XXL' : 150
  };
  buyNow(product: any) {
  if (localStorage.getItem('adminToken') || localStorage.getItem('isAdmin')) {
    alert('Admin cannot buy or add to cart.');
    return;
  }
  const token = localStorage.getItem('token');
  if (!token) {
    this.router.navigate(['/login']);
    return;
  }
  if (this.purchaseQuantity > product.stock) {
    alert('Cannot buy more than available stock!');
    return;
  }
  // Prepare order item details
  const orderItem = {
    product,
    size: this.selectedsize,
    quantity: this.purchaseQuantity,
    colour: this.selectedColour, // Include selected colour
    basePrice: this.getBasePrice(),
    discount: product.discount || 0,
    finalPrice: this.getDiscountedPrice()
  };
  // Navigate to order page with order item as state
   const existingOrderItems = window.history.state.buyAllItems || [];

  // Add new product to existing products
  const updatedOrderItems = [...existingOrderItems, orderItem];

  this.router.navigate(['/order'], { state: { buyAllItems: updatedOrderItems } });
}
  getBasePrice(): number {
  return this.product.price + (this.sizePriceMap[this.selectedsize] || 0);
}

getDiscountedPrice(): number {
  const base = this.getBasePrice();
  return base - (base * (this.product.discount || 0) / 100);
}
incrementQuantity() {
  if (this.purchaseQuantity < this.product.stock) {
    this.purchaseQuantity++;
  }
}

decrementQuantity() {
  if (this.purchaseQuantity > 1) {
    this.purchaseQuantity--;
  }
}
getFinalPrice(): number {
  return this.getBasePrice();
}

 addToCart() {
  if (localStorage.getItem('adminToken') || localStorage.getItem('isAdmin')) {
    alert('Admin cannot buy or add to cart.');
    return;
  }
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  if (!token || !userId) {
    this.router.navigate(['/login']);
    return;
  }

  // Check current quantity of this product in cart
  this.cartService.getCart(userId).subscribe(
    (cart: any) => {
      const existing = cart.items.find(
        (item: any) => item.productId._id === this.product._id && item.size === this.selectedsize
      );
      const currentQty = existing ? existing.quantity : 0;
      const totalQty = currentQty + this.purchaseQuantity;

      if (totalQty > this.product.stock) {
        alert(`Cannot add more than available stock! Because product is added to cart and  its in hold of ${currentQty} in cart. Only ${this.product.stock - currentQty} left.`);
        return;
      }

      // Proceed to add to cart
     this.cartService.addToCart(
    userId,
    this.product._id,
    this.purchaseQuantity,
    this.selectedsize,
    this.selectedColour // Pass colour
  ).subscribe({
   next: (updatedCart: any) => {
  // Update localStorage and trigger badge update
  localStorage.setItem('cart', JSON.stringify(updatedCart));
  window.dispatchEvent(new Event('storage'));
},
    error: (err) => { alert('Failed to add to cart.'); }
  });

    },
    (err) => {
      alert('Failed to check cart.');
      console.error('Cart check error:', err);
    }
  );

}
  goBack() {
    this.location.back(); // Navigate back to the previous page
  }  
}

