import { ProductModel } from './product-model';

export interface FavoritePagination {
  items: ProductModel[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasMore: boolean;
}

export interface FavoriteResponse {
  data: FavoritePagination;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface AddToFavoriteResponse {
  data: number;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface DeleteFavoriteResponse {
  data: number;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}
