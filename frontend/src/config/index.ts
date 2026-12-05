export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5003/api';
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');
export const WHATSAPP_NUMBER: string = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '94783104157').replace(/\D/g, '');
export const SHOP_NAME = 'Lily Heaven';
export const TOKEN_KEY = 'lh_admin_token';
