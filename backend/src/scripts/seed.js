/**
 * Seed script.
 *   npm run seed         -> creates/updates the admin, adds missing categories, adds sample products if there are none
 *   npm run seed:fresh   -> also wipes ALL categories and products first (dev only!)
 * Admin credentials come from ADMIN_USERNAME / ADMIN_PASSWORD in backend/.env
 */
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { assertEnv } from '../config/env.js';
import { connectDB } from '../config/db.js';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { uploadsRoot } from '../utils/helpers.js';

assertEnv();

const CATEGORIES = ['Rings', 'Earrings', 'Necklaces', 'Bracelets', 'Press-On Nails', 'Phone Cases / Back Covers', 'Fashion Accessories', 'Other Accessories'];

const PALETTE = ['#F6EEE1', '#E1EDD8', '#CFE3B8', '#C4E8D8', '#BFE4E1', '#C4DDF2', '#D2DDF5'];

const SAMPLES = [
  { name: 'Pearl Dome Ring', category: 'Rings', price: 1250, featured: true, description: 'A soft pearl-toned dome ring with an adjustable gold-tone band. Light enough for everyday wear.' },
  { name: 'Twisted Gold Ring Set', category: 'Rings', price: 1800, description: 'Set of three stackable twisted rings. Mix and match or wear together.' },
  { name: 'Petal Drop Earrings', category: 'Earrings', price: 950, featured: true, description: 'Delicate petal-shaped drop earrings with hypoallergenic posts.' },
  { name: 'Mini Hoop Earrings', category: 'Earrings', price: 750, description: 'Everyday mini hoops with a smooth polished finish.' },
  { name: 'Lily Pendant Necklace', category: 'Necklaces', price: 2200, featured: true, description: 'Fine chain necklace with a small lily-inspired pendant.' },
  { name: 'Beaded Charm Bracelet', category: 'Bracelets', price: 1100, description: 'Pastel beaded bracelet with a tiny charm and stretch fit.' },
  { name: 'Pastel Press-On Nails (24 pcs)', category: 'Press-On Nails', price: 1500, featured: true, description: 'Reusable press-on nails in soft pastel shades. Includes glue tabs and a prep kit.' },
  { name: 'Floral Back Cover', category: 'Phone Cases / Back Covers', price: 1650, available: false, description: 'Slim protective back cover with a pressed-flower print. Message us for your phone model.' },
  { name: 'Satin Hair Scrunchie Trio', category: 'Fashion Accessories', price: 650, description: 'Three satin scrunchies in matching pastel shades.' },
];

const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const writePlaceholder = (index, name) => {
  const bg = PALETTE[index % PALETTE.length];
  const fg = PALETTE[(index + 3) % PALETTE.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
<rect width="800" height="800" fill="${bg}"/>
<circle cx="560" cy="250" r="230" fill="${fg}" opacity=".7"/>
<circle cx="260" cy="560" r="170" fill="#fff" opacity=".45"/>
<text x="400" y="420" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="#4a3b35">${escapeXml(name)}</text>
<text x="400" y="470" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#7a6a62">Lily Heaven - sample image</text>
</svg>`;
  const file = `sample-${index + 1}.svg`;
  fs.mkdirSync(path.join(uploadsRoot, 'samples'), { recursive: true });
  fs.writeFileSync(path.join(uploadsRoot, 'samples', file), svg);
  return `/uploads/samples/${file}`;
};

const run = async () => {
  const username = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!username || password.length < 8) {
    console.error('Set ADMIN_USERNAME and an ADMIN_PASSWORD of at least 8 characters in backend/.env');
    process.exit(1);
  }

  await connectDB();

  if (process.argv.includes('--fresh')) {
    await Promise.all([Product.deleteMany({}), Category.deleteMany({})]);
    console.log('Removed all categories and products.');
  }

  let admin = await Admin.findOne({ username });
  if (admin) {
    admin.password = password;
    await admin.save();
    console.log(`Updated password for admin "${username}".`);
  } else {
    await Admin.create({ username, password });
    console.log(`Created admin "${username}".`);
  }

  const byName = {};
  for (const name of CATEGORIES) {
    const cat = (await Category.findOne({ name })) || (await Category.create({ name }));
    byName[name] = cat;
  }
  console.log(`Categories ready (${CATEGORIES.length}).`);

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(
      SAMPLES.map((p, i) => ({
        name: p.name,
        description: p.description,
        price: p.price,
        category: byName[p.category]._id,
        images: [writePlaceholder(i, p.name)],
        isAvailable: p.available !== false,
        isFeatured: !!p.featured,
      }))
    );
    console.log(`Added ${SAMPLES.length} sample products.`);
  } else {
    console.log('Products already exist - sample products skipped.');
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
