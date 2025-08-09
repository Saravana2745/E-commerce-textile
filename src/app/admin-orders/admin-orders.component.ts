import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../services/product.service';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.css'
})
export class AdminOrdersComponent {
  outofStockProducts: any[] = [];
acceptOrder(_t16: any) {
throw new Error('Method not implemented.');
}
orders: any[] = [];
  http: HttpClient;

constructor(private productService: ProductService, private router: Router, http: HttpClient) {
  this.http = http;
}

ngOnInit(): void {
  this.loadOrders();
  this.checkOutOfStock();
}
checkOutOfStock() {
  this.http.get<any[]>('/api/products').subscribe(products => {
    this.outofStockProducts = products.filter(p => p.stock === 0);
  });
}

loadOrders(): void {
  this.productService.getOrders().subscribe((data) => {
    this.orders = data;
  });
}

dispatchOrder(order: any): void {
  this.productService.updateOrderStatus(order._id, 'Dispatched').subscribe(() => {
    this.loadOrders();
  });
}

rejectOrder(order: any): void {
  this.productService.updateOrderStatus(order._id, 'Rejected').subscribe(() => {
    this.loadOrders();
  });
}
goBack() {
    this.router.navigate(['/admin']); // Change '/admin' to your desired route
  }
}