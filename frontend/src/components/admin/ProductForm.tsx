import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Category, Product } from '../../types';
import FormField from '../common/FormField';
import { Spinner } from '../common/Spinner';
import ImageUploader from './ImageUploader';
import { useToast } from '../../context/ToastContext';

interface Props {
  categories: Category[];
  initial?: Product;
  submitting: boolean;
  onSubmit: (form: FormData) => void;
}

type Errors = Partial<Record<'name' | 'price' | 'discountPrice' | 'category' | 'description', string>>;

export default function ProductForm({ categories, initial, submitting, onSubmit }: Props) {
  const toast = useToast();
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [price, setPrice] = useState(initial ? String(initial.price) : '');
  const [discountPrice, setDiscountPrice] = useState(initial ? String(initial.discountPrice ?? initial.offerPrice ?? '') : '');
  const [category, setCategory] = useState(initial?.category?._id ?? '');
  const [isAvailable, setIsAvailable] = useState(initial?.isAvailable ?? true);
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [existing, setExisting] = useState<string[]>(initial?.images ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Errors>({});

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = 'Enter a product name.';
    if (price === '' || Number.isNaN(Number(price)) || Number(price) < 0) e.price = 'Enter a price of 0 or more.';
    if (discountPrice !== '' && (Number.isNaN(Number(discountPrice)) || Number(discountPrice) < 0)) e.discountPrice = 'Enter a valid offer price.';
    else if (discountPrice !== '' && Number(discountPrice) >= Number(price)) e.discountPrice = 'Offer price must be lower than previous price.';
    if (!category) e.category = 'Choose a category.';
    if (description.length > 2000) e.description = 'Description is too long (max 2000 characters).';
    return e;
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    const form = new FormData();
    form.append('name', name.trim());
    form.append('description', description.trim());
    form.append('price', price);
    form.append('discountPrice', discountPrice);
    form.append('category', category);
    form.append('isAvailable', String(isAvailable));
    form.append('isFeatured', String(isFeatured));
    if (initial) form.append('existingImages', JSON.stringify(existing));
    files.forEach((f) => form.append('images', f));
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-7" noValidate>
      <FormField label="Product name" htmlFor="name" error={errors.name}>
        <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-3">
        <FormField label="Previous price (Rs.)" htmlFor="price" error={errors.price}>
          <input id="price" type="number" min="0" step="1" inputMode="decimal" className="field" value={price} onChange={(e) => setPrice(e.target.value)} />
        </FormField>
        <FormField label="Discount / offer price (Rs.)" htmlFor="discountPrice" error={errors.discountPrice}>
          <input id="discountPrice" type="number" min="0" step="1" inputMode="decimal" className="field" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} placeholder="Optional" />
        </FormField>
        <FormField label="Category" htmlFor="category" error={errors.category}>
          <select id="category" className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Choose a category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </FormField>
      </div>

      <FormField label="Description" htmlFor="description" error={errors.description}>
        <textarea id="description" rows={5} className="field" value={description} onChange={(e) => setDescription(e.target.value)} />
      </FormField>

      <div>
        <span className="label">Images</span>
        <ImageUploader existing={existing} files={files} onExistingChange={setExisting} onFilesChange={setFiles} onError={toast.error} />
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#3F6B63]" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} /> Available (uncheck for out of stock)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#3F6B63]" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Show in “Featured” on the home page</label>
      </div>

      <div className="flex justify-end gap-3 border-t border-line pt-5">
        <Link to="/admin/products" className="btn-outline">Cancel</Link>
        <button type="submit" className="btn-primary" disabled={submitting}>{submitting && <Spinner className="h-4 w-4" />} {initial ? 'Save changes' : 'Add product'}</button>
      </div>
    </form>
  );
}
