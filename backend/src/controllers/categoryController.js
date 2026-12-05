import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { asyncHandler, HttpError, slugify } from '../utils/helpers.js';

const cleanName = (v) => String(v || '').trim();

export const listCategories = asyncHandler(async (_req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json(categories.map((c) => ({ ...c, productCount: map.get(String(c._id)) || 0 })));
});

export const createCategory = asyncHandler(async (req, res) => {
  const name = cleanName(req.body.name);
  if (!name) throw new HttpError(400, 'Category name is required.');
  if (await Category.exists({ slug: slugify(name) })) throw new HttpError(409, 'A category with this name already exists.');
  const category = await Category.create({ name });
  res.status(201).json({ ...category.toObject(), productCount: 0 });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const name = cleanName(req.body.name);
  if (!name) throw new HttpError(400, 'Category name is required.');
  const category = await Category.findById(req.params.id);
  if (!category) throw new HttpError(404, 'Category not found.');
  const clash = await Category.exists({ slug: slugify(name), _id: { $ne: category._id } });
  if (clash) throw new HttpError(409, 'A category with this name already exists.');
  category.name = name;
  await category.save();
  res.json(category);
});

/** Delete a category. If it has products, `?reassignTo=<categoryId>` is required. */
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new HttpError(404, 'Category not found.');

  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    const { reassignTo } = req.query;
    if (!reassignTo) {
      throw new HttpError(409, `This category has ${productCount} product(s). Choose another category to move them to.`, { productCount });
    }
    if (String(reassignTo) === String(category._id)) throw new HttpError(400, 'Choose a different category.');
    const target = await Category.findById(reassignTo);
    if (!target) throw new HttpError(400, 'Target category not found.');
    await Product.updateMany({ category: category._id }, { category: target._id });
  }
  await category.deleteOne();
  res.json({ message: 'Category deleted.' });
});
