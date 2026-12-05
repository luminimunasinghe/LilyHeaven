import type { ReactNode } from 'react';

export default function SectionHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-3xl sm:text-4xl">{title}</h2>
        {description && <p className="mt-1 max-w-xl text-ink-soft">{description}</p>}
      </div>
      {action}
    </div>
  );
}
