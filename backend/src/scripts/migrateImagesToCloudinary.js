/**
 * One-time migration: uploads the product images stored on disk (backend/uploads/products)
 * to Cloudinary and replaces the paths saved in MongoDB with the Cloudinary URLs.
 *
 * Usage (from the backend folder):
 *   node src/scripts/migrateImagesToCloudinary.js --dry-run        # just show what would happen
 *   node src/scripts/migrateImagesToCloudinary.js                  # upload + update the database
 *   node src/scripts/migrateImagesToCloudinary.js --delete-local   # ...and delete local files that were uploaded
 *   add --samples to also migrate the seed placeholder images (/uploads/samples/)
 *
 * Needs MONGODB_URI and the three CLOUDINARY_* variables in backend/.env.
 * Safe to run more than once: images that are already Cloudinary URLs are skipped.
 */
import fs from 'fs/promises';
import path from 'path';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { assertEnv } from '../config/env.js';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import { uploadsRoot } from '../utils/helpers.js';

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const DELETE_LOCAL = args.has('--delete-local');
const INCLUDE_SAMPLES = args.has('--samples');
const FOLDER = 'lilyheaven/products';

assertEnv();

const prefixes = ['/uploads/products/', ...(INCLUDE_SAMPLES ? ['/uploads/samples/'] : [])];
const isLocal = (img) => typeof img === 'string' && prefixes.some((p) => img.startsWith(p));

const run = async () => {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!DRY_RUN && !(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET)) {
        console.error('Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in backend/.env first.');
        process.exit(1);
    }
    cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });

    await connectDB();
    console.log(DRY_RUN ? 'DRY RUN: nothing will be uploaded or changed.\n' : 'Starting migration...\n');

    const uploaded = new Map(); // local path -> cloudinary url (so a file used twice is uploaded once)
    const stats = { products: 0, uploaded: 0, missing: 0, failed: 0, skipped: 0, deletedLocal: 0 };

    const products = await Product.find({}).select('name images');
    for (const product of products) {
        if (!product.images.some(isLocal)) {
            stats.skipped += product.images.length;
            continue;
        }
        let changed = false;
        const newImages = [];
        const uploadedHere = [];

        for (const img of product.images) {
            if (!isLocal(img)) {
                newImages.push(img);
                stats.skipped += 1;
                continue;
            }
            const filePath = path.join(uploadsRoot, img.replace('/uploads/', ''));
            if (!filePath.startsWith(uploadsRoot)) {
                newImages.push(img);
                continue;
            }
            try {
                await fs.access(filePath);
            } catch {
                console.warn(`  MISSING  "${product.name}": ${img} (file not on disk, left unchanged)`);
                stats.missing += 1;
                newImages.push(img);
                continue;
            }
            if (DRY_RUN) {
                console.log(`  would upload  "${product.name}": ${img}`);
                newImages.push(img);
                continue;
            }
            try {
                let url = uploaded.get(img);
                if (!url) {
                    const result = await cloudinary.uploader.upload(filePath, {
                        folder: FOLDER,
                        resource_type: 'image',
                        transformation: [{ width: 1600, height: 1600, crop: 'limit' }],
                    });
                    url = result.secure_url;
                    uploaded.set(img, url);
                }
                console.log(`  uploaded  "${product.name}": ${img}\n            -> ${url}`);
                newImages.push(url);
                uploadedHere.push(filePath);
                stats.uploaded += 1;
                changed = true;
            } catch (err) {
                console.error(`  FAILED   "${product.name}": ${img} (${err.message}), left unchanged`);
                stats.failed += 1;
                newImages.push(img);
            }
        }

        if (changed) {
            await Product.updateOne({ _id: product._id }, { $set: { images: newImages } });
            stats.products += 1;
            if (DELETE_LOCAL) {
                for (const f of uploadedHere) {
                    await fs.unlink(f).then(() => (stats.deletedLocal += 1)).catch(() => {});
                }
            }
        }
    }

    console.log('\nDone.');
    console.log(`  Products updated : ${stats.products}`);
    console.log(`  Images uploaded  : ${stats.uploaded}`);
    console.log(`  Already migrated / not local: ${stats.skipped}`);
    console.log(`  Missing files    : ${stats.missing}`);
    console.log(`  Failed uploads   : ${stats.failed}`);
    if (DELETE_LOCAL) console.log(`  Local files deleted: ${stats.deletedLocal}`);
    await mongoose.disconnect();
};

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
