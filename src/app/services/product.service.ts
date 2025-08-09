import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductService {
  // searchProducts method implemented below
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // Get all products
  getProducts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/products`);
  }

  // Get a single product by ID
  getProduct(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/products/${id}`);
  }

  // Add a new product
  addProduct(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/products`, formData);
  }

  // Update an existing product
  updateProduct(id: string, formData: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/products/${id}`, formData);
  }

  // Delete a product
  deleteProduct(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/products/${id}`);
  }
  getProductsByCategory(category: string): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/products/category/${category}`);
}
getOrders() {
  return this.http.get<any[]>('/api/orders');
}

updateOrderStatus(orderId: string, status: string) {
  return this.http.patch(`/api/orders/${orderId}/status`, { status });
}
searchProducts(query: string): Observable<any[]> {
  return this.http.get<any[]>(`/api/products/search?q=${encodeURIComponent(query)}`);
}
}