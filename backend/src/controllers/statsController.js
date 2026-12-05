import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/helpers.js';

export const getStats = asyncHandler(async (_req, res) => {
  const [totalProducts, totalCategories, availableProducts, recentProducts] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    Product.countDocuments({ isAvailable: true }),
    Product.find().populate('category', 'name slug').sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  res.json({
    totalProducts,
    totalCategories,
    availableProducts,
    outOfStockProducts: totalProducts - availableProducts,
    recentProducts,
  });
});
