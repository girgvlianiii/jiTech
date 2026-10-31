export interface CategoryModel {
  id: number;
  name: string;
  imageUrl: string;
  description: string;
  productCount: number;
  canDelete: boolean;
}

export interface CategoriesResponse {
    data: CategoryModel[]
}