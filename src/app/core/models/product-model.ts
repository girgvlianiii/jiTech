export interface ProductModel {
  id: number;
  stock: number;
  name: string;
  brand: string;
  model: string;
  price: number;
  imageUrl: string;
  isFavorite: boolean;
  rating: number;
  createdAt: string;
  canDelete: boolean;
  category: {
    id: number;
    name: string;
    imageUrl: string;
    description: string;
    productCount: number;
    canDelete: boolean;
  };
}

export interface ProductPagination {
  items: ProductModel[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ProductResponse {
  data: ProductPagination;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface ProductDetailsModel extends ProductModel {
  description: string;
  imageUrls: string[];
  specifications: Record<string, string>;
}

export interface ProductDetailsResponse {
  data: ProductDetailsModel;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface ProductFilterParams {
  search?: string;
  brand?: string;
  inStock?: boolean;
  sortBy?: string;
  categoryId?: number;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  sortDescending?: boolean;
  take: number;
  page: number;
}
