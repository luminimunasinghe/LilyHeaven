import type { Category } from '../types';
import { request } from './api';

export const categoryService = {
  list: () => request<Category[]>('/categories'),
  create: (name: string) => request<Category>('/categories', { method: 'POST', body: { name }, auth: true }),
  update: (id: string, name: string) => request<Category>(`/categories/${id}`, { method: 'PUT', body: { name }, auth: true }),
  remove: (id: string, reassignTo?: string) =>
    request<{ message: string }>(`/categories/${id}`, { method: 'DELETE', auth: true, params: { reassignTo } }),
};
