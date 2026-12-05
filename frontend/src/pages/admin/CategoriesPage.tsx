import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import type { Category } from '../../types';
import PageHeader from '../../components/admin/PageHeader';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader, Spinner } from '../../components/common/Spinner';
import { EmptyState, ErrorState } from '../../components/common/States';

export default function CategoriesPage() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => categoryService.list(), []);

  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);

  const [editing, setEditing] = useState<Category | null>(null);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [reassignTo, setReassignTo] = useState('');
  const [deleting, setDeleting] = useState(false);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return toast.error('Enter a category name.');
    setAdding(true);
    try {
      await categoryService.create(newName.trim());
      toast.success('Category added.');
      setNewName('');
      reload();
    } catch (err) { toast.error((err as Error).message); } finally { setAdding(false); }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editName.trim()) return toast.error('Enter a category name.');
    setSaving(true);
    try {
      await categoryService.update(editing._id, editName.trim());
      toast.success('Category renamed.');
      setEditing(null);
      reload();
    } catch (err) { toast.error((err as Error).message); } finally { setSaving(false); }
  };

  const openDelete = (c: Category) => { setToDelete(c); setReassignTo(''); };
  const needsReassign = (toDelete?.productCount ?? 0) > 0;
  const others = data?.filter((c) => c._id !== toDelete?._id) ?? [];

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await categoryService.remove(toDelete._id, needsReassign ? reassignTo : undefined);
      toast.success('Category deleted.');
      setToDelete(null);
      reload();
    } catch (err) { toast.error((err as Error).message); } finally { setDeleting(false); }
  };

  return (
    <>
      <PageHeader title="Categories" description="Create and organise the groups customers browse by." />

      <form onSubmit={add} className="mb-6 flex gap-3">
        <input className="field" placeholder="New category name, e.g. Hair Clips" aria-label="New category name" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={60} />
        <button className="btn-primary shrink-0" disabled={adding}>{adding ? <Spinner className="h-4 w-4" /> : <Plus className="h-4 w-4" />} Add</button>
      </form>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : data!.length === 0 ? (
        <EmptyState title="No categories yet" message="Add a category above, then assign products to it." />
      ) : (
        <ul className="card divide-y divide-line">
          {data!.map((c) => (
            <li key={c._id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{c.name}</p>
                <p className="text-sm text-ink-soft">{c.productCount} {c.productCount === 1 ? 'product' : 'products'}</p>
              </div>
              <button onClick={() => { setEditing(c); setEditName(c.name); }} aria-label={`Rename ${c.name}`} className="rounded-full p-2 text-ink-soft hover:bg-pear hover:text-ink"><Pencil className="h-5 w-5" /></button>
              <button onClick={() => openDelete(c)} aria-label={`Delete ${c.name}`} className="rounded-full p-2 text-ink-soft hover:bg-[#fdf1ef] hover:text-[#b4493f]"><Trash2 className="h-5 w-5" /></button>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} title="Rename category" onClose={() => setEditing(null)}>
        <form onSubmit={save}>
          <label htmlFor="edit-name" className="label">Category name</label>
          <input id="edit-name" className="field" value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={60} autoFocus />
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />} Save changes</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!toDelete} title="Delete this category?" confirmLabel="Delete category" busy={deleting} disabled={needsReassign && !reassignTo} onConfirm={confirmDelete} onClose={() => setToDelete(null)}>
        {needsReassign ? (
          <>
            <p><strong className="text-ink">{toDelete?.name}</strong> has {toDelete?.productCount} product(s). Choose a category to move them to before deleting.</p>
            <select className="field mt-3" aria-label="Move products to" value={reassignTo} onChange={(e) => setReassignTo(e.target.value)}>
              <option value="">Move products to…</option>
              {others.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            {others.length === 0 && <p className="mt-2 text-[#b4493f]">Create another category first so the products have somewhere to go.</p>}
          </>
        ) : (
          <p><strong className="text-ink">{toDelete?.name}</strong> will be removed. This can’t be undone.</p>
        )}
      </ConfirmDialog>
    </>
  );
}
