import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../services/product.service';
import { Router } from '@angular/router';
import { OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface ColourOption {
  name: string;
  hex: string;
  photo?: File | null;
}

interface Product {
  name: string;
  price: number;
  category: string;
  subcategory?: string;
  description?: string;
  stock?: number;
  discount?: number;
  colours: ColourOption[];
  photo?: File | null;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css'],
  imports: [CommonModule, FormsModule],
})
export class AdminComponent implements OnInit, OnDestroy {
  products: any[] = [];
  product: Product = this.createEmptyProduct();
  editIndex: number | null = null;
  selectedCategory: string = '';
  selectedSubcategory: string = '';
  filteredProducts: any[] = [];
  availableCategories: string[] = [];
  availableSubcategories: string[] = [];
  productPhotos: File[] = [];
  additionalPhotos: (File | null)[] = [];
  selectedPhoto: string[] = [];
    newOrders: any[] = [];
  notificationVisible = false;
  notificationText = '';
  pollInterval: any;

  // Category and subcategory map for dropdowns
  subcategoryMap: { [key: string]: string[] } = {
    sarees: ['Silk', 'Cotton', 'Celebrity', 'Designer'],
    mens: ['Casuals', 'Formals', 'Jeans', 'Silk wear'],
    womens: ['Tops', 'Bottoms', 'Indian', 'Unstitched'],
    kids: ['Boys', 'Girls']
  };

  constructor(
    private productService: ProductService,
    private router: Router,
    private http: HttpClient
  ) {}
  ngOnDestroy(): void {
    // Clean up polling interval if set
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  ngOnInit(): void {
    // Always show all categories from the map
    this.availableCategories = Object.keys(this.subcategoryMap);
    this.selectedCategory = '';
    this.availableSubcategories = this.getAllSubcategories();
    this.loadProducts();
     this.startOrderPolling();
  }

  createEmptyProduct(): Product {
    return {
      name: '',
      price: 0,
      category: '',
      subcategory: '',
      description: '',
      stock: 0,
      discount: 0,
      colours: [],
      photo: null,
    };
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe((data) => {
      this.products = data;
      this.filteredProducts = [...this.products];
      // No need to update availableCategories here, as we want all from the map
      this.availableSubcategories = this.getSubcategoriesForSelectedCategory();
    });
  }

  getAllSubcategories(): string[] {
    // Flatten all subcategories from the map
    return Array.from(
      new Set(
        Object.values(this.subcategoryMap).flat()
      )
    );
  }

  getSubcategoriesForSelectedCategory(): string[] {
    if (!this.selectedCategory) {
      return this.getAllSubcategories();
    }
    return this.subcategoryMap[this.selectedCategory] || [];
  }

  filterProducts(): void {
    // Update available subcategories first
    this.availableSubcategories = this.getSubcategoriesForSelectedCategory();

    // Then filter products
    this.filteredProducts = this.products.filter(product => {
      const matchesCategory = this.selectedCategory ? product.category === this.selectedCategory : true;
      const matchesSubcategory = this.selectedSubcategory ? product.subcategory === this.selectedSubcategory : true;
      return matchesCategory && matchesSubcategory;
    });
  }

  onPhotoSelect(event: Event, index: number) {
    const select = event.target as HTMLSelectElement;
    this.selectedPhoto[index] = select.value;
  }

  addColour(): void {
    this.product.colours.push({ name: '', hex: '#000000', photo: null });
  }

  removeColour(index: number): void {
    this.product.colours.splice(index, 1);
  }

  onPhotosChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.productPhotos = Array.from(input.files);
    }
  }

  addAdditionalPhoto(): void {
    this.additionalPhotos.push(null);
  }

  removeAdditionalPhoto(index: number): void {
    this.additionalPhotos.splice(index, 1);
  }

  onAdditionalPhotoChange(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.additionalPhotos[index] = input.files[0];
    }
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.product.photo = input.files[0];
    }
  }

  onSubmit(): void {
    const { name, price, category, subcategory, description, stock, discount, colours, photo } = this.product;
    const formData = new FormData();

    formData.append('name', name);
    formData.append('price', String(price));
    formData.append('category', category);
    formData.append('subcategory', subcategory || '');
    formData.append('description', description || '');
    formData.append('stock', String(stock || 0));
    formData.append('discount', String(discount || 0));
    formData.append('colours', JSON.stringify(colours));

    // Main product photo (optional, for backward compatibility)
    if (photo) {
      formData.append('photo', photo);
    }

    // All product images (main and additional) as 'photos'
    if (this.productPhotos && this.productPhotos.length > 0) {
      this.productPhotos.forEach(img => {
        formData.append('photos', img);
      });
    }
    if (this.additionalPhotos && this.additionalPhotos.length > 0) {
      this.additionalPhotos.forEach(img => {
        if (img) formData.append('photos', img);
      });
    }

    const request$ = this.editIndex === null
      ? this.productService.addProduct(formData)
      : this.productService.updateProduct(this.products[this.editIndex]._id, formData);

    request$.subscribe(() => {
      this.loadProducts();
      this.resetForm();
    });
  }

 editProduct(index: number): void {
  // Get the product from the filtered list
  const selectedProduct = this.filteredProducts[index];
  // Find the index in the full products array
  const realIndex = this.products.findIndex(p => p._id === selectedProduct._id);
  if (realIndex === -1) return; // Not found, do nothing

  this.product = {
    ...selectedProduct,
    price: Number(selectedProduct.price),
    stock: Number(selectedProduct.stock || 0),
    discount: Number(selectedProduct.discount || 0),
    colours: selectedProduct.colours ? [...selectedProduct.colours] : [],
    photo: null, // Reset photo for editing; user must re-upload if changing
  };
  this.productPhotos = [];
  this.additionalPhotos = [];
  this.editIndex = realIndex; // Use the real index in the full products array
}
  deleteProduct(index: number): void {
    const id = this.products[index]._id;
    this.productService.deleteProduct(id).subscribe(() => {
      this.loadProducts();
      if (this.editIndex === index) {
        this.editIndex = null;
      }
    });
  }

  viewOrders() {
    // Navigate to the admin orders page
    this.router.navigate(['/admin/orders']);
  }

  resetForm(): void {
    this.product = this.createEmptyProduct();
    this.productPhotos = [];
    this.additionalPhotos = [];
    this.editIndex = null;
  }

  startOrderPolling() {
    this.pollInterval = setInterval(() => {
      this.http.get<any[]>('/api/orders/new').subscribe(orders => {
        if (orders.length > this.newOrders.length) {
          const newCount = orders.length - this.newOrders.length;
          this.notificationText = `${newCount} new order${newCount > 1 ? 's' : ''} received!`;
          this.notificationVisible = true;
          setTimeout(() => this.notificationVisible = false, 5000);
        }
        this.newOrders = orders;
      });
    }, 5000); // Poll every 5 seconds
  }
}