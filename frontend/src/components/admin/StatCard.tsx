import type { LucideIcon } from 'lucide-react';

export default function StatCard({ label, value, icon: Icon, tint }: { label: string; value: number; icon: LucideIcon; tint: string }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tint}`}><Icon className="h-6 w-6" /></span>
      <div>
        <p className="text-sm text-ink-soft">{label}</p>
        <p className="font-display text-3xl font-medium">{value}</p>
      </div>
    </div>
  );
}
