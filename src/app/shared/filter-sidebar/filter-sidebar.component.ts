import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-filter-sidebar',
  templateUrl: './filter-sidebar.component.html',
  styleUrls: ['./filter-sidebar.component.css'],
  imports: [CommonModule, FormsModule]
})
export class FilterSidebarComponent {
  @Input() priceMin = 0;
  @Input() priceMax = 1000000;
  @Input() selectedColor = '';
  @Input() availableColors: { name: string, hex: string }[] = [];
  @Input() stockStatus = '';
  showFilter: boolean = false;

  @Output() priceMinChange = new EventEmitter<number>();
  @Output() priceMaxChange = new EventEmitter<number>();
  @Output() selectedColorChange = new EventEmitter<string>();
  @Output() stockStatusChange = new EventEmitter<string>();
  @Output() filter = new EventEmitter<void>();

 // filepath: src/app/shared/filter-sidebar/filter-sidebar.component.ts
// ...existing code...
onPriceMinChange(event: Event) {
  const value = (event.target as HTMLInputElement).valueAsNumber;
  this.priceMinChange.emit(value);
}

onPriceMaxChange(event: Event) {
  const value = (event.target as HTMLInputElement).valueAsNumber;
  this.priceMaxChange.emit(value);
}

onColorChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value;
  this.selectedColorChange.emit(value);
}

onStockStatusChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value;
  this.stockStatusChange.emit(value);
}

onFilter() {
  this.filter.emit();
}
}