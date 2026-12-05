export default function AvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${available ? 'bg-pistachio/70 text-[#2f5a3f]' : 'bg-[#f1e3e0] text-[#8a3f37]'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${available ? 'bg-[#3f7a4f]' : 'bg-[#b4493f]'}`} />
      {available ? 'Available' : 'Out of stock'}
    </span>
  );
}
