export interface Category {
  _id: string;
  name: string;
  slug: string;
  productCount?: number;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  offerPrice?: number | null;
  category: Pick<Category, '_id' | 'name' | 'slug'> | null;
  images: string[];
  isAvailable: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  pages: number;
}

export interface ProductQuery {
  category?: string;
  search?: string;
  available?: boolean;
  featured?: boolean;
  sort?: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'name';
  page?: number;
  limit?: number;
}

export interface AdminStats {
  totalProducts: number;
  totalCategories: number;
  availableProducts: number;
  outOfStockProducts: number;
  recentProducts: Product[];
}

export interface AuthUser {
  id: string;
  username: string;
}
