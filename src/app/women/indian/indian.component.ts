import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
@Component({
  selector: 'app-indian',
  imports: [CommonModule, FormsModule],
  templateUrl: './indian.component.html',
  styleUrl: './indian.component.css'
})
export class IndianComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];
  availableColors: { name: string, hex: string }[] = [];
  priceRange: number = 1000000;
  selectedColor: string = '';
  stockStatus: string = '';
  priceMin: number = 0;
  priceMax: number = 1000000;

  constructor(private productService: ProductService, private router: Router) {}

  ngOnInit() {
    this.productService.getProducts().subscribe(data => {
      this.products = data.filter(
        p => p.category === 'womens' &&
        (p.subcategory?.toLowerCase() === 'indian' || p.subcategory?.toLowerCase() === 'indian wear' || p.subcategory?.toLowerCase() === 'traditional' || p.subcategory?.toLowerCase() === 'traditional wear')
      );
      this.filteredProducts = [...this.products];
      this.availableColors = this.getAvailableColors();
    });
  }
  viewProduct(product: any) {
    this.router.navigate(['/product', product._id]);
  }

  filterProducts() {
    this.filteredProducts = this.products.filter(product =>
      product.price >= this.priceMin &&
      product.price <= this.priceMax &&
      (this.selectedColor ? product.colours?.some((c: any) => c.name === this.selectedColor) : true) &&
      (this.stockStatus === 'in' ? product.stock > 0 : this.stockStatus === 'out' ? product.stock === 0 : true)
    );
  }
  resetFilters() {
  this.priceMin = 0;
  this.priceMax = 1000000;
  this.selectedColor = '';
  this.stockStatus = '';
  this.filterProducts();
}


  selectColor(colorName: string) {
    this.selectedColor = colorName;
    this.filterProducts();
  }

  getColorImage(product: any, colorName: string): string {
    const colorObj = product.colours?.find((c: any) => c.name === colorName);
    return colorObj && colorObj.image ? 'http://localhost:3000' + colorObj.image : '';
  }

  private getAvailableColors(): { name: string, hex: string }[] {
    const colorMap = new Map<string, string>();
    this.products.forEach(product => {
      product.colours?.forEach((color: any) => {
        if (color.name && color.hex) {
          colorMap.set(color.name, color.hex);
        }
      });
    });
    return Array.from(colorMap, ([name, hex]) => ({ name, hex }));
  }
}
