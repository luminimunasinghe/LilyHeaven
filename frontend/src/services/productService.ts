import type { AdminStats, Product, ProductListResponse, ProductQuery } from '../types';
import { request } from './api';

export const productService = {
  list: (query: ProductQuery = {}) => request<ProductListResponse>('/products', { params: { ...query } }),
  get: (id: string) => request<Product>(`/products/${id}`),
  create: (form: FormData) => request<Product>('/products', { method: 'POST', body: form, auth: true }),
  update: (id: string, form: FormData) => request<Product>(`/products/${id}`, { method: 'PUT', body: form, auth: true }),
  remove: (id: string) => request<{ message: string }>(`/products/${id}`, { method: 'DELETE', auth: true }),
  stats: () => request<AdminStats>('/admin/stats', { auth: true }),
};
