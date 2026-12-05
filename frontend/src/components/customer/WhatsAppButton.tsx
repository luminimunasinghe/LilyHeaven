import { MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../../utils/whatsapp';

export function OrderButton({ productName, label = 'Order via WhatsApp', className = '' }: { productName?: string; label?: string; className?: string }) {
  return (
    <a href={buildWhatsAppLink(productName)} target="_blank" rel="noopener noreferrer" className={`btn-whatsapp ${className}`}>
      <MessageCircle className="h-5 w-5" /> {label}
    </a>
  );
}

export function FloatingWhatsApp() {
  return (
    <a
      href={buildWhatsAppLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Lily Heaven on WhatsApp"
      className="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lift transition-transform hover:scale-105"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
