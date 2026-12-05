import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/admin/PageHeader';
import ProductForm from '../../components/admin/ProductForm';
import { PageLoader } from '../../components/common/Spinner';
import { ErrorState } from '../../components/common/States';

/** Used for both /admin/products/add and /admin/products/:id/edit */
export default function ProductFormPage() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const categories = useAsync(() => categoryService.list(), []);
  const product = useAsync(() => (id ? productService.get(id) : Promise.resolve(null)), [id]);

  const handleSubmit = async (form: FormData) => {
    setSubmitting(true);
    try {
      if (id) await productService.update(id, form);
      else await productService.create(form);
      toast.success(editing ? 'Product updated.' : 'Product added.');
      navigate('/admin/products');
    } catch (e) {
      toast.error((e as Error).message);
      setSubmitting(false);
    }
  };

  const loading = categories.loading || product.loading;
  const error = categories.error || product.error;

  return (
    <>
      <PageHeader title={editing ? 'Edit product' : 'Add product'} />
      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={() => { categories.reload(); product.reload(); }} /> : (
        <ProductForm categories={categories.data ?? []} initial={product.data ?? undefined} submitting={submitting} onSubmit={handleSubmit} />
      )}
    </>
  );
}
