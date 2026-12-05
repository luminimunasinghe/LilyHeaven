
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

import { v2 as cloudinary } from 'cloudinary';

import {
    uploadsRoot,
    HttpError,
} from './helpers.js';

const EXT = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
};

const FOLDER = 'lilyheaven/products';

export const cloudinaryEnabled = () =>
    Boolean(
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );

let configured = false;

const configure = () => {
    if (configured) return;

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    });

    configured = true;
};

/**
 * Upload one image to Cloudinary.
 * Multer memory storage provides file.buffer.
 */
const uploadOneToCloudinary = (file) =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: FOLDER,
                resource_type: 'image',
                transformation: [
                    {
                        width: 1600,
                        height: 1600,
                        crop: 'limit',
                    },
                ],
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                if (!result?.secure_url) {
                    return reject(
                        new Error('Cloudinary did not return an image URL.')
                    );
                }

                resolve(result.secure_url);
            }
        );

        stream.end(file.buffer);
    });

/**
 * Save one image locally for development only.
 */
const saveOneLocally = async (file) => {
    const extension = EXT[file.mimetype];

    if (!extension) {
        throw new HttpError(400, 'Unsupported image type.');
    }

    const filename = `${crypto.randomUUID()}${extension}`;

    const directory = path.join(
        uploadsRoot,
        'products'
    );

    await fs.mkdir(directory, { recursive: true });

    await fs.writeFile(
        path.join(directory, filename),
        file.buffer
    );

    return `/uploads/products/${filename}`;
};

/**
 * Extract Cloudinary public ID from its secure URL.
 * Handles version and transformation segments.
 */
const getCloudinaryPublicId = (imageUrl) => {
    try {
        const parsedUrl = new URL(imageUrl);

        if (!parsedUrl.hostname.endsWith('cloudinary.com')) {
            return null;
        }

        const parts = parsedUrl.pathname
            .split('/')
            .filter(Boolean);

        const uploadIndex = parts.indexOf('upload');

        if (uploadIndex === -1) {
            return null;
        }

        const afterUpload = parts.slice(uploadIndex + 1);

        // Find the version segment, if present.
        const versionIndex = afterUpload.findIndex(
            (part) => /^v\d+$/.test(part)
        );

        const publicIdParts =
            versionIndex >= 0
                ? afterUpload.slice(versionIndex + 1)
                : afterUpload.filter(
                    (part) => !/^(c_|w_|h_|q_|f_|e_|a_|g_|r_|t_)/.test(part)
                );

        if (!publicIdParts.length) {
            return null;
        }

        const lastIndex = publicIdParts.length - 1;

        publicIdParts[lastIndex] = publicIdParts[lastIndex]
            .replace(/\.[^.]+$/, '');

        return publicIdParts.join('/');
    } catch {
        return null;
    }
};

/**
 * Save multiple uploaded images.
 *
 * Production: Cloudinary only.
 * Development: Cloudinary if configured, otherwise local disk.
 */
export const saveImages = async (files = []) => {
    if (!files.length) {
        return [];
    }

    const useCloudinary = cloudinaryEnabled();

    if (process.env.NODE_ENV === 'production' && !useCloudinary) {
        throw new HttpError(
            500,
            'Cloudinary is not configured. Please contact the administrator.'
        );
    }

    if (useCloudinary) {
        configure();
    }

    const results = await Promise.allSettled(
        files.map((file) =>
            useCloudinary
                ? uploadOneToCloudinary(file)
                : saveOneLocally(file)
        )
    );

    const saved = results
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value);

    if (saved.length !== files.length) {
        await Promise.allSettled(
            saved.map((url) => deleteImage(url))
        );

        const failed = results.find(
            (result) => result.status === 'rejected'
        );

        console.error(
            'Image upload failed:',
            failed?.reason
        );

        throw new HttpError(
            502,
            'Image upload failed. Please try again.'
        );
    }

    return saved;
};

/**
 * Delete one stored image.
 * Supports local paths and Cloudinary URLs.
 */
export const deleteImage = async (url) => {
    try {
        if (!url) return;

        // Delete local development image.
        if (url.startsWith('/uploads/products/')) {
            const file = path.resolve(
                uploadsRoot,
                url.replace('/uploads/', '')
            );

            if (
                file.startsWith(`${uploadsRoot}${path.sep}`)
            ) {
                await fs.unlink(file);
            }

            return;
        }

        // Delete Cloudinary image.
        if (
            url.includes('res.cloudinary.com') &&
            cloudinaryEnabled()
        ) {
            configure();

            const publicId = getCloudinaryPublicId(url);

            if (publicId) {
                await cloudinary.uploader.destroy(
                    publicId,
                    { resource_type: 'image' }
                );
            }
        }
    } catch (error) {
        // Cleanup errors should not break product requests.
        console.error('Image deletion failed:', error.message);
    }
};
