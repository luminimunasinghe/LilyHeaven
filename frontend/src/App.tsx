import { Route, Routes } from 'react-router-dom';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import HomePage from './pages/customer/HomePage';
import ShopPage from './pages/customer/ShopPage';
import CategoriesPage from './pages/customer/CategoriesPage';
import ProductDetailsPage from './pages/customer/ProductDetailsPage';
import ContactPage from './pages/customer/ContactPage';
import NotFoundPage from './pages/customer/NotFoundPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import ProductsPage from './pages/admin/ProductsPage';
import ProductFormPage from './pages/admin/ProductFormPage';
import AdminCategoriesPage from './pages/admin/CategoriesPage';

export default function App() {
  return (
    <Routes>
      {/* Customer website: /lilyheaven */}
      <Route element={<CustomerLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="product/:id" element={<ProductDetailsPage />} />
        <Route path="contact" element={<ContactPage />} />
      </Route>

      {/* Admin dashboard: /lilyheaven/admin */}
      <Route path="admin">
        <Route index element={<AdminLoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/add" element={<ProductFormPage />} />
            <Route path="products/:id/edit" element={<ProductFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
          </Route>
        </Route>
      </Route>

      <Route element={<CustomerLayout />}><Route path="*" element={<NotFoundPage />} /></Route>
    </Routes>
  );
}
