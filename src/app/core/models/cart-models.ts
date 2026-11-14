import { ProductModel } from './product-model';

export interface CartItemModel {
  id: number;
  quantity: number;
  price: number;
  totalPrice: number;
  product: ProductModel;
}

export interface CartPagination {
  items: CartItemModel[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasMore: boolean;
}

export interface CartResponse {
  data: CartPagination;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface AddToCartResponse {
  data: number;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface CheckoutResponse {
  message: string;
  itemCount: number;
}
