import { API_ORIGIN } from '../config';

export const formatPrice = (value: number) => `Rs. ${value.toLocaleString('en-LK')}`;

export const imageUrl = (path?: string) => {
  if (!path) return '';
  return /^https?:\/\//i.test(path) ? path : `${API_ORIGIN}${path}`;
};

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
