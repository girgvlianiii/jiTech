import { Component, inject } from '@angular/core';
import { Categories } from './categories/categories';
import { Products } from './products/products';

@Component({
  selector: 'app-shop',
  imports: [Categories, Products],
  templateUrl: './shop.html',
  styleUrl: './shop.scss',
})
export class Shop {}
