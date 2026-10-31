import { Component, inject, OnInit, signal } from '@angular/core';
import { CategoryService } from '../../../core/services/category-service';
import { CategoryModel } from '../../../core/models/category-model';

@Component({
  selector: 'app-categories',
  imports: [],
  templateUrl: './categories.html',
  styleUrl: './categories.scss',
})
export class Categories implements OnInit {
  private CategoryService = inject(CategoryService);
  categories = signal<CategoryModel[]>([]);
  isLoading = signal<boolean>(true)

  getCategories() {
    this.CategoryService.getCategories().subscribe({
      next: (data) => {
        this.categories.set(data.data)
        this.isLoading.set(false)
      },
      error: (err) => {
        console.log("Categories render failed :( " + err.message)
        this.isLoading.set(false)
      }
    });
  }

  ngOnInit(): void {
    this.getCategories();
  }
}
