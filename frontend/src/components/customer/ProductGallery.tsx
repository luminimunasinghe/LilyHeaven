import { useState } from 'react';
import { imageUrl } from '../../utils/format';

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) {
    return <div className="grid aspect-square place-items-center rounded-2xl bg-pear text-ink-faint">No image</div>;
  }
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl border border-line bg-pear">
        <img src={imageUrl(images[active])} alt={name} className="h-full w-full object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button key={img} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${i === active ? 'border-deep' : 'border-transparent'}`}>
              <img src={imageUrl(img)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
