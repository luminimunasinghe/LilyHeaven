
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

import {
  asyncHandler,
  HttpError,
  escapeRegex,
} from '../utils/helpers.js';

import {
  saveImages,
  deleteImage,
} from '../utils/imageStorage.js';

const toBool = (v, fallback = false) =>
    v === undefined
        ? fallback
        : v === true || v === 'true' || v === '1';

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  name: { name: 1 },
};

/**
 * Validate and normalise product request data.
 */
const parseBody = async (body) => {
  const name = String(body.name || '').trim();
  const description = String(body.description || '').trim();
  const price = Number(body.price);

  const rawDiscountPrice = body.discountPrice ?? body.offerPrice;

  const hasDiscountPrice =
      rawDiscountPrice !== undefined &&
      rawDiscountPrice !== null &&
      String(rawDiscountPrice).trim() !== '';

  const discountPrice = hasDiscountPrice
      ? Number(rawDiscountPrice)
      : null;

  if (!name) {
    throw new HttpError(400, 'Product name is required.');
  }

  if (!Number.isFinite(price) || price < 0) {
    throw new HttpError(400, 'Enter a valid price.');
  }

  if (
      hasDiscountPrice &&
      (!Number.isFinite(discountPrice) || discountPrice < 0)
  ) {
    throw new HttpError(
        400,
        'Enter a valid discount or offer price.'
    );
  }

  if (hasDiscountPrice && discountPrice >= price) {
    throw new HttpError(
        400,
        'Discount price must be lower than the previous price.'
    );
  }

  if (
      !mongoose.isValidObjectId(body.category) ||
      !(await Category.exists({ _id: body.category }))
  ) {
    throw new HttpError(400, 'Choose a valid category.');
  }

  return {
    name,
    description,
    price,
    discountPrice,
    offerPrice: discountPrice,
    category: body.category,
    isAvailable: toBool(body.isAvailable, true),
    isFeatured: toBool(body.isFeatured, false),
  };
};

/**
 * GET /api/products
 * List products with filters, search and pagination.
 */
export const listProducts = asyncHandler(async (req, res) => {
  const {
    category,
    search,
    available,
    featured,
    sort = 'newest',
  } = req.query;

  const page = Math.max(
      parseInt(req.query.page, 10) || 1,
      1
  );

  const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 12, 1),
      100
  );

  const filter = {};

  if (category) {
    if (mongoose.isValidObjectId(category)) {
      filter.category = category;
    } else {
      const cat = await Category.findOne({
        slug: String(category),
      });

      filter.category = cat ? cat._id : null;
    }
  }

  if (search) {
    filter.name = {
      $regex: escapeRegex(String(search).trim()),
      $options: 'i',
    };
  }

  if (available !== undefined && available !== '') {
    filter.isAvailable = toBool(available);
  }

  if (featured !== undefined && featured !== '') {
    filter.isFeatured = toBool(featured);
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
        .populate('category', 'name slug')
        .sort(SORTS[sort] || SORTS.newest)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
  });
});

/**
 * GET /api/products/:id
 * Get one product.
 */
export const getProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new HttpError(404, 'Product not found.');
  }

  const product = await Product.findById(req.params.id)
      .populate('category', 'name slug');

  if (!product) {
    throw new HttpError(404, 'Product not found.');
  }

  res.json(product);
});

/**
 * POST /api/products
 * Create a product and upload its images.
 */
export const createProduct = asyncHandler(async (req, res) => {
  const data = await parseBody(req.body);

  const images = await saveImages(req.files || []);

  try {
    const product = await Product.create({
      ...data,
      images,
    });

    res.status(201).json(
        await product.populate('category', 'name slug')
    );
  } catch (error) {
    // Remove uploaded images if product creation fails.
    await Promise.allSettled(
        images.map((url) => deleteImage(url))
    );

    throw error;
  }
});

/**
 * PUT/PATCH /api/products/:id
 * Update product details and images.
 */
export const updateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new HttpError(404, 'Product not found.');
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new HttpError(404, 'Product not found.');
  }

  const data = await parseBody(req.body);

  let keep = product.images || [];

  if (req.body.existingImages !== undefined) {
    try {
      const parsed = JSON.parse(req.body.existingImages);

      if (!Array.isArray(parsed)) {
        throw new Error('existingImages must be an array.');
      }

      keep = product.images.filter((img) =>
          parsed.includes(img)
      );
    } catch {
      throw new HttpError(400, 'Invalid existingImages value.');
    }
  }

  const added = await saveImages(req.files || []);

  const removed = product.images.filter(
      (img) => !keep.includes(img)
  );

  try {
    Object.assign(product, data, {
      images: [...keep, ...added],
    });

    await product.save();
  } catch (error) {
    // Clean up newly uploaded images if update fails.
    await Promise.allSettled(
        added.map((url) => deleteImage(url))
    );

    throw error;
  }

  // Delete removed images after successful database update.
  await Promise.allSettled(
      removed.map((url) => deleteImage(url))
  );

  res.json(
      await product.populate('category', 'name slug')
  );
});

/**
 * DELETE /api/products/:id
 * Delete a product and its images.
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new HttpError(404, 'Product not found.');
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new HttpError(404, 'Product not found.');
  }

  const images = [...(product.images || [])];

  await product.deleteOne();

  await Promise.allSettled(
      images.map((url) => deleteImage(url))
  );

  res.json({
    message: 'Product deleted.',
  });
});
