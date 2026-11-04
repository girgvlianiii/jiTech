import { Component, inject, signal } from '@angular/core';
import { Categories } from './categories/categories';
import { Products } from './products/products';

@Component({
  selector: 'app-shop',
  imports: [Categories, Products],
  templateUrl: './shop.html',
  styleUrl: './shop.scss',
})
export class Shop {
  selectedCategoryId = signal<number | null>(null);

  onCategorySelected(id: number | null) {
    this.selectedCategoryId.set(id);
  }
}
