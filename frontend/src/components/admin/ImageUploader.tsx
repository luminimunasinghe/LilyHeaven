import { useEffect, useMemo, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { imageUrl } from '../../utils/format';

export const MAX_IMAGES = 5;
export const MAX_SIZE_MB = 5;

interface Props {
  existing: string[];
  files: File[];
  onExistingChange: (images: string[]) => void;
  onFilesChange: (files: File[]) => void;
  onError: (message: string) => void;
}

export default function ImageUploader({ existing, files, onExistingChange, onFilesChange, onError }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const total = existing.length + files.length;

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const valid = incoming.filter((f) => /^image\/(jpeg|png|webp|gif)$/.test(f.type) && f.size <= MAX_SIZE_MB * 1024 * 1024);
    if (valid.length !== incoming.length) onError(`Only JPG, PNG, WEBP or GIF images up to ${MAX_SIZE_MB}MB are allowed.`);
    const room = MAX_IMAGES - total;
    if (valid.length > room) onError(`You can add up to ${MAX_IMAGES} images per product.`);
    onFilesChange([...files, ...valid.slice(0, Math.max(room, 0))]);
    if (input.current) input.current.value = '';
  };

  const tile = 'relative h-24 w-24 overflow-hidden rounded-xl border border-line bg-pear';
  const removeBtn = 'absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-ink shadow-soft hover:bg-white';

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {existing.map((img) => (
          <div key={img} className={tile}>
            <img src={imageUrl(img)} alt="" className="h-full w-full object-cover" />
            <button type="button" className={removeBtn} aria-label="Remove image" onClick={() => onExistingChange(existing.filter((i) => i !== img))}><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        {previews.map((src, i) => (
          <div key={src} className={tile}>
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button type="button" className={removeBtn} aria-label="Remove image" onClick={() => onFilesChange(files.filter((_, idx) => idx !== i))}><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        {total < MAX_IMAGES && (
          <button type="button" onClick={() => input.current?.click()} className="grid h-24 w-24 place-items-center rounded-xl border-2 border-dashed border-line text-ink-soft hover:border-deep hover:bg-pear">
            <span className="flex flex-col items-center gap-1 text-xs"><ImagePlus className="h-6 w-6" /> Add</span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={(e) => addFiles(e.target.files)} />
      <p className="mt-2 text-xs text-ink-faint">Up to {MAX_IMAGES} images, {MAX_SIZE_MB}MB each. The first image is the main one.</p>
    </div>
  );
}
