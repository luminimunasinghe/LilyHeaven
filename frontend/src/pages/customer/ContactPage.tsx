import { Clock, MessageCircle } from 'lucide-react';
import { OrderButton } from '../../components/customer/WhatsAppButton';
import { whatsappDisplayNumber } from '../../utils/whatsapp';

export default function ContactPage() {
  return (
    <div className="container-page py-10">
      <h1 className="text-4xl sm:text-5xl">Contact us</h1>
      <p className="mt-1 max-w-lg text-ink-soft">The quickest way to reach us is WhatsApp. Send a message to ask about a product, check stock or place an order.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="card p-6">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#25D366]/20 text-[#1b7a3e]"><MessageCircle className="h-6 w-6" /></span>
          <h2 className="mt-4 text-2xl">WhatsApp</h2>
          <p className="mt-1 text-ink-soft">{whatsappDisplayNumber()}</p>
          <OrderButton label="Start a chat" className="mt-5" />
        </div>
        <div className="card p-6">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-powder text-ink"><Clock className="h-6 w-6" /></span>
          <h2 className="mt-4 text-2xl">How ordering works</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-soft">
            <li>Open a product and tap “Order via WhatsApp”.</li>
            <li>Send the pre-filled message to us.</li>
            <li>We confirm availability, price and delivery with you.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
