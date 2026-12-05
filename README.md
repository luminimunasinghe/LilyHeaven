# Lily Heaven

Online shop showcase for **Lily Heaven**: customers browse products by category and order through WhatsApp. The shop owner manages products and categories from a private admin dashboard.

**Stack:** React + TypeScript + Vite + Tailwind CSS + React Router + Lucide (frontend) · Node.js + Express + MongoDB/Mongoose + JWT + bcrypt (backend)

| Site | Dev URL                                |
|---|----------------------------------------|
| Customer website | http://localhost:5173/lilyheaven       |
| Admin dashboard | http://localhost:5173/lilyheaven/admin |
| API | http://localhost:5003/api              |

(To use `http://localhost/lilyheaven` without a port, see [Serving on port 80](#serving-on-port-80).)

---

## 1. Requirements

- Node.js 18 or newer
- MongoDB running locally (Community Server, or a free MongoDB Atlas connection string)

## 2. Setup

```bash
# 1. Install everything (root + backend + frontend)
npm run install:all

# 2. Backend environment
cp backend/.env.example backend/.env
#    Edit backend/.env:  JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD, MONGODB_URI

# 3. Frontend environment (optional, defaults work for local dev)
cp frontend/.env.example frontend/.env

# 4. Create the admin account + sample categories and products
npm run seed

# 5. Run both servers
npm run dev
```

Or run them separately: `npm run dev:backend` and `npm run dev:frontend`.

Open http://localhost:5173/lilyheaven and log in at `/lilyheaven/admin` with the username and password you put in `backend/.env`.

### Admin account

The admin is created by the seed script from **environment variables** (nothing is hardcoded in the frontend):

```
ADMIN_USERNAME=admin
ADMIN_PASSWORD=ChangeMe!12345     # use at least 8 characters, change it!
```

Passwords are stored as bcrypt hashes. To change the password later, edit `ADMIN_PASSWORD` in `.env` and run `npm run seed` again (it updates the existing admin). There is no public registration.

### Seed commands

| Command | What it does |
|---|---|
| `npm run seed` | Creates/updates the admin, adds the 8 starter categories, adds 9 sample products only if the shop has no products yet |
| `npm run seed --prefix backend -- --fresh` (or `npm run seed:fresh --prefix backend`) | Also **deletes all categories and products** first. Development only |

Sample product images are generated as pastel SVG placeholders in `backend/uploads/samples/`.

---

## 3. Features

**Customer website:** home page (hero, categories, featured, latest), shop page with category filter, search, sorting and pagination, product details with image gallery, "Order via WhatsApp" button (opens WhatsApp with the product name pre-filled), contact page, floating WhatsApp button, responsive layout.

**Admin dashboard:** login with password toggle, protected routes, logout, stats (total/available/out-of-stock products, categories, recently added), product add/edit/delete with image upload, search and filters, category add/rename/delete, with a required "move products to…" step when deleting a category that has products.

**Security:** bcrypt password hashing, JWT auth, all admin API routes protected, login rate limiting, Helmet headers, CORS limited to your frontend origins, upload type and size checks (JPG/PNG/WEBP/GIF, 5MB, 5 images).

## 4. WhatsApp ordering

The number is set in `frontend/.env` (`VITE_WHATSAPP_NUMBER=94783104157`, digits only, with country code). Buttons use `https://wa.me/<number>?text=<message>`, which works on phones (opens the app) and computers (WhatsApp Web / desktop app).

Message: *"Hello Lily Heaven! I'm interested in purchasing [Product Name]. Could you please provide more details?"*

## 5. Folder structure

```
lily-heaven/
├── backend/
│   ├── src/
│   │   ├── config/        env + database connection
│   │   ├── models/        Admin, Category, Product (Mongoose)
│   │   ├── controllers/   auth, category, product, stats
│   │   ├── middleware/    auth (JWT), upload (multer), error handling
│   │   ├── routes/        API routes
│   │   ├── scripts/       seed.js
│   │   ├── utils/         helpers
│   │   └── server.js
│   ├── uploads/           uploaded product images (git-ignored)
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/    Button-level UI: Logo, Modal, ConfirmDialog, States, Pagination…
    │   │   ├── customer/  Navbar, Footer, ProductCard, ProductGrid, ProductGallery, WhatsAppButton…
    │   │   └── admin/     AdminSidebar, ProductForm, ImageUploader, StatCard…
    │   ├── layouts/       CustomerLayout, AdminLayout
    │   ├── pages/
    │   │   ├── customer/  Home, Shop, Categories, ProductDetails, Contact, NotFound
    │   │   └── admin/     Login, Dashboard, Products, ProductForm, Categories
    │   ├── routes/        ProtectedRoute
    │   ├── services/      api.ts (fetch wrapper) + auth/category/product services
    │   ├── context/       AuthContext, ToastContext
    │   ├── hooks/         useAsync, useDebounce
    │   ├── types/         shared TypeScript interfaces
    │   ├── utils/         format helpers, whatsapp link builder
    │   └── config/        env-based settings
    ├── tailwind.config.js design tokens (pastel palette, fonts)
    └── vite.config.ts     base path /lilyheaven/
```

## 6. API overview

Public: `GET /api/products` (query: `category` id or slug, `search`, `available`, `featured`, `sort`, `page`, `limit`), `GET /api/products/:id`, `GET /api/categories`, `POST /api/auth/login`

Admin (Bearer token): `POST/PUT/DELETE /api/products` (multipart form, field `images`), `POST/PUT/DELETE /api/categories` (`DELETE ?reassignTo=<id>` when the category has products), `GET /api/admin/stats`, `GET /api/auth/me`

## 7. Serving on port 80

The paths `/lilyheaven` and `/lilyheaven/admin` are built in. To drop the `:5173` port in development, set `VITE_DEV_PORT=80` in `frontend/.env` and run the dev server with permission to use port 80 (`sudo` on macOS/Linux, an Administrator terminal on Windows), then add `http://localhost` to `CLIENT_ORIGIN` in `backend/.env` (already included in the example).

For a production build run `npm run build`; the static files are in `frontend/dist`. Serve them under `/lilyheaven/` and make your web server fall back to `index.html` for unknown paths under that prefix (needed for React Router). Set `VITE_API_URL` to your real API URL **before** building.

## 8. Image storage (Cloudinary later)

Images are saved on disk in `backend/uploads/products` and served from `/uploads`. This is fine locally, but many hosts wipe local disks, so plan to move to Cloudinary before deploying. The only places to change are `middleware/upload.js` (upload) and the helpers that build/delete image paths (`productController.js`, `utils/helpers.js`). The frontend already accepts full `https://` image URLs.

## 9. What was tested, and what wasn't

Tested in the build environment with a real MongoDB 8 server:

- Backend: seed script, login (valid/invalid), JWT-protected routes (rejected without a valid token), category create/duplicate-name/rename/delete including the reassign rule, product create with image upload, edit with image removal (file deleted from disk), delete, validation errors, non-image upload rejection, search/category/featured filters.
- Frontend: TypeScript type-check and production build pass. A headless Chromium run covered home, shop, product page, the generated WhatsApp link, redirect of the admin area to login, wrong-password message, password visibility toggle, login, dashboard, product list, and adding a product with an image through the form.

**Not tested / limitations:**

- Opening WhatsApp itself (the link format is standard `wa.me`, but I could not launch WhatsApp).
- Serving on port 80, Windows, and Safari/Firefox. Only Chromium was used.
- Google Fonts (Fraunces, DM Sans) need an internet connection; without it the site falls back to Georgia/system fonts.
- Category and product editing screens were exercised through the API and the add-product form. The edit-product and category-management screens were not clicked through in a browser.
- Cloudinary is not implemented yet (see section 8). Social media links in the footer are placeholders: search for `TODO` in `Footer.tsx`.
- No automated test suite is included.
- `bcryptjs` (pure JavaScript, same hashing format) is used instead of native `bcrypt` to avoid compiler problems on Windows.

## 10. Troubleshooting

- **"Cannot reach the server":** the backend isn't running, or `VITE_API_URL` is wrong.
- **CORS error in the browser console:** add the exact origin you're using to `CLIENT_ORIGIN` in `backend/.env` and restart the backend.
- **Backend exits immediately:** `MONGODB_URI` is wrong or MongoDB isn't running.
- **Can't log in:** run `npm run seed` again after checking `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
