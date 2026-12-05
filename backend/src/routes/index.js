import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import { uploadProductImages } from '../middleware/upload.js';
import { login, me } from '../controllers/authController.js';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';
import { getStats } from '../controllers/statsController.js';

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: 'Too many login attempts. Try again in a few minutes.' } });

// Auth
router.post('/auth/login', loginLimiter, login);
router.get('/auth/me', protect, me);

// Categories (public read, admin write)
router.get('/categories', listCategories);
router.post('/categories', protect, createCategory);
router.put('/categories/:id', protect, updateCategory);
router.delete('/categories/:id', protect, deleteCategory);

// Products (public read, admin write)
router.get('/products', listProducts);
router.get('/products/:id', getProduct);
router.post('/products', protect, uploadProductImages, createProduct);
router.put('/products/:id', protect, uploadProductImages, updateProduct);
router.delete('/products/:id', protect, deleteProduct);

// Admin dashboard
router.get('/admin/stats', protect, getStats);

export default router;
